import { syncRefUserToCrm } from '$lib/server/crm';
import { dbFromPlatform } from '$lib/server/db';
import {
	LoginError,
	pollWechat,
	sendEmailCode,
	startWechat,
	verifyEmailCode,
	type NextripIdentity
} from '$lib/server/nextrip';
import {
	clearUserCookie,
	currentRefUser,
	linkEmail,
	setUserCookie,
	signInWith
} from '$lib/server/user-auth';
import { json, type RequestHandler } from '@sveltejs/kit';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const POST: RequestHandler = async ({ params, request, cookies, platform, url }) => {
	// 只收 JSON：别的网站没法用普通表单替访客发起登录或退出
	if (!request.headers.get('content-type')?.startsWith('application/json')) {
		return json({ error: '请求格式不对。' }, { status: 415 });
	}
	const body = ((await request.json().catch(() => null)) ?? {}) as Record<string, unknown>;
	const env = platform?.env;
	const db = dbFromPlatform(platform);
	const email = String(body.email ?? '').trim().toLowerCase().slice(0, 80);

	const finish = async (identity: NextripIdentity) => {
		if (!db) throw new LoginError(500, 'D1 数据库还没有绑定。');
		const { user, created } = await signInWith(db, identity);
		await setUserCookie(cookies, user.id, env, url.protocol === 'https:');
		platform?.ctx?.waitUntil(syncRefUserToCrm(env, db, user.id, created ? 'register' : 'login'));
	};

	try {
		switch (params.action) {
			case 'email-send':
				if (!EMAIL_RE.test(email)) throw new LoginError(400, '邮箱格式不对，请检查。');
				await sendEmailCode(env, request, email);
				return json({ ok: true });

			case 'email-verify': {
				const code = String(body.code ?? '').trim();
				if (!EMAIL_RE.test(email) || !/^\d{6}$/.test(code)) {
					throw new LoginError(400, '请填写邮箱和 6 位验证码。');
				}
				if (body.link !== true) {
					await finish(await verifyEmailCode(env, request, email, code));
					return json({ ok: true });
				}
				const current = await currentRefUser(cookies, db, env);
				if (!db || !current) throw new LoginError(401, '请先登录。');
				const identity = await verifyEmailCode(env, request, email, code);
				const userId = await linkEmail(db, current, identity);
				await setUserCookie(cookies, userId, env, url.protocol === 'https:');
				return json({ ok: true });
			}

			case 'wechat-start':
				return json(await startWechat(env, request, body.launch === true));

			case 'wechat-status': {
				const result = await pollWechat(env, request, String(body.ticket ?? ''));
				if (result.status === 'ok') await finish(result.identity);
				return json({ status: result.status });
			}

			case 'logout':
				clearUserCookie(cookies);
				return json({ ok: true });

			default:
				return json({ error: 'not found' }, { status: 404 });
		}
	} catch (error) {
		if (error instanceof LoginError) return json({ error: error.message }, { status: error.status });
		console.error('login failed', params.action, error);
		return json({ error: '登录出了点问题，请稍后再试。' }, { status: 500 });
	}
};
