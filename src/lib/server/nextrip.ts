import { sha256 } from './crypto';

/**
 * 登录借用下一站：邮箱验证码、微信小程序扫码都由它完成，这里通过服务绑定 NXT 转发。
 * 做法和 AI卡包、记一笔一致，下一站不用改代码。
 *
 * 下一站登录成功会给一把口令（nk…），它能打开那个人的行程，
 * 所以只在这里用一次来查「是谁」，不保存、不写日志、不交给浏览器。
 */
const ORIGIN = 'https://www.nextrip.cc';
const KEY_RE = /^nk[a-z2-9]{20,40}$/;
const TOK_RE = /^nxt-[0-9a-f]{8,}$/;
const TICKET_RE = /^[a-z2-9]{8,32}$/;

export type NextripIdentity = {
	/** 下一站账号的内部 ID，随机生成、不会重复使用 */
	uid: string;
	/** 以前并进这个账号的其他账号 */
	mergedUids: string[];
	email: string;
	name: string;
};
type Reply = Record<string, any>;

export class LoginError extends Error {
	constructor(
		readonly status: number,
		message: string
	) {
		super(message);
	}
}

async function ask(
	env: App.Platform['env'] | undefined,
	request: Request,
	path: string,
	options: { body?: unknown } = {}
) {
	if (!env?.NXT) throw new LoginError(503, '登录服务还没接上，请稍后再试。');
	// 带上访客 IP：下一站按 IP 限次数，不带的话所有人会挤在同一个名额里
	const headers = new Headers({ 'X-Src': 'ref' });
	for (const name of ['CF-Connecting-IP', 'User-Agent']) {
		const value = request.headers.get(name);
		if (value) headers.set(name, value);
	}
	if (options.body !== undefined) headers.set('Content-Type', 'application/json');

	let response: Response;
	try {
		response = await env.NXT.fetch(`${ORIGIN}${path}`, {
			method: options.body === undefined ? 'GET' : 'POST',
			headers,
			body: options.body === undefined ? undefined : JSON.stringify(options.body)
		});
	} catch {
		throw new LoginError(502, '登录服务暂时连不上，请稍后再试。');
	}
	const data = (await response.json().catch(() => ({}))) as Reply;
	return { ok: response.ok, status: response.status, data };
}

function failure(reply: { status: number; data: Reply }, fallback: string) {
	// 下一站的 msg 是写给用户看的；error 多数是代号，只有中文的才能直接显示
	const text = [reply.data.msg, reply.data.error].find(
		(value) => typeof value === 'string' && /[\u4e00-\u9fff]/.test(value)
	);
	return new LoginError(reply.status >= 400 ? reply.status : 502, text ?? fallback);
}

async function identityFromKey(
	env: App.Platform['env'] | undefined,
	key: unknown
): Promise<NextripIdentity> {
	if (typeof key !== 'string' || !KEY_RE.test(key)) {
		throw new LoginError(502, '登录失败，请重试。');
	}
	if (!env?.NXT_DB) throw new LoginError(503, '登录服务还没接上，请稍后再试。');
	const account = await env.NXT_DB.prepare(
		`SELECT a.uid, a.email, json_extract(a.extra, '$.profile.name') AS name
		 FROM account_keys k JOIN accounts a ON a.uid = k.uid WHERE k.key_hash = ?`
	)
		.bind(await sha256(key))
		.first<{ uid: string; email: string | null; name: string | null }>();
	if (!account?.uid) throw new LoginError(502, '没认出这个账号，请重试。');
	const merged = await env.NXT_DB.prepare('SELECT from_uid FROM account_merged WHERE into_uid = ?')
		.bind(account.uid)
		.all<{ from_uid: string }>();
	return {
		uid: account.uid,
		mergedUids: merged.results.map((row: { from_uid: string }) => row.from_uid),
		email: (account.email ?? '').trim().toLowerCase(),
		name: (account.name ?? '').trim()
	};
}

export async function sendEmailCode(
	env: App.Platform['env'] | undefined,
	request: Request,
	email: string
) {
	const reply = await ask(env, request, '/auth/send', { body: { email } });
	if (!reply.ok) throw failure(reply, '验证码发送失败，请稍后再试。');
}

export async function verifyEmailCode(
	env: App.Platform['env'] | undefined,
	request: Request,
	email: string,
	code: string
): Promise<NextripIdentity> {
	const verified = await ask(env, request, '/auth/verify', { body: { email, code } });
	if (!verified.ok) throw failure(verified, '验证失败，请重试。');
	if (!TOK_RE.test(String(verified.data.code ?? ''))) throw new LoginError(502, '登录失败，请重试。');

	const login = await ask(env, request, '/acct/login', { body: { tok: verified.data.code } });
	if (!login.ok) throw failure(login, '登录失败，请重试。');
	// 验证码已经证明这个邮箱是本人的，以它为准
	return { ...(await identityFromKey(env, login.data.key)), email };
}

export async function startWechat(
	env: App.Platform['env'] | undefined,
	request: Request,
	launch: boolean
) {
	const reply = await ask(env, request, '/wx/qr', { body: launch ? { launch: true } : {} });
	const { ticket, img, openlink } = reply.data;
	const usable = launch
		? /^weixin:\/\/dl\/business\/\?t=[\w-]+$/.test(openlink ?? '')
		: /^data:image\//.test(img ?? '');
	if (!reply.ok || !TICKET_RE.test(ticket ?? '') || !usable) {
		throw failure(reply, '微信暂时打不开，请稍后再试或改用邮箱。');
	}
	return { ticket: ticket as string, img: (img as string) ?? '', openlink: (openlink as string) ?? '' };
}

export async function pollWechat(
	env: App.Platform['env'] | undefined,
	request: Request,
	ticket: string
): Promise<{ status: 'new' | 'scanned' | 'expired' } | { status: 'ok'; identity: NextripIdentity }> {
	if (!TICKET_RE.test(ticket)) return { status: 'expired' };
	const reply = await ask(env, request, `/wx/qr/status?t=${ticket}`);
	if (!reply.ok) throw failure(reply, '微信暂时连不上，请稍后再试。');
	if (reply.data.status === 'ok') {
		return { status: 'ok', identity: await identityFromKey(env, reply.data.key) };
	}
	return { status: ['new', 'scanned'].includes(reply.data.status) ? reply.data.status : 'expired' };
}
