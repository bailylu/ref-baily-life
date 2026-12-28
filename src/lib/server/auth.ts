import type { D1Database } from '@cloudflare/workers-types';
import type { Cookies } from '@sveltejs/kit';
import { readToken, safeEqual, sha256, signToken } from './crypto';

type Env = App.Platform['env'] | undefined;

const COOKIE_NAME = 'ref_admin';
const MAX_AGE = 60 * 60 * 24 * 14;
const LOGIN_LIMIT = 10;
const LOGIN_WINDOW_SECONDS = 15 * 60;

/** 密码也参与签名：改了管理密码，旧的登录立即失效 */
function adminSecret(env: Env) {
	if (!env?.ADMIN_PASSWORD || !env.SESSION_SECRET) return null;
	return `admin:${env.SESSION_SECRET}:${env.ADMIN_PASSWORD}`;
}

export async function isAdmin(cookies: Cookies, env: Env) {
	const secret = adminSecret(env);
	return Boolean(secret && (await readToken(secret, cookies.get(COOKIE_NAME))) === 'admin');
}

export function clearAdminCookie(cookies: Cookies) {
	cookies.delete(COOKIE_NAME, { path: '/' });
}

/** 原子计数，超过次数返回 false */
async function withinLimit(db: D1Database, key: string, limit: number, windowSeconds: number) {
	const now = Math.floor(Date.now() / 1000);
	const row = await db
		.prepare(
			`INSERT INTO rate_limits (k, n, reset_at) VALUES (?1, 1, ?2)
			 ON CONFLICT(k) DO UPDATE SET
			   n = CASE WHEN reset_at <= ?3 THEN 1 ELSE n + 1 END,
			   reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END
			 RETURNING n`
		)
		.bind(key, now + windowSeconds, now)
		.first<{ n: number }>();
	return (row?.n ?? limit + 1) <= limit;
}

/** 校验管理密码并写入 cookie。成功返回 null，失败返回状态码和提示 */
export async function loginAdmin(options: {
	password: string;
	ip: string;
	cookies: Cookies;
	env: Env;
	db: D1Database | undefined;
	secure: boolean;
}): Promise<{ status: number; error: string } | null> {
	const { password, ip, cookies, env, db, secure } = options;
	const secret = adminSecret(env);
	if (!secret || !env?.ADMIN_PASSWORD) {
		return { status: 400, error: '还没有配置 ADMIN_PASSWORD 和 SESSION_SECRET。' };
	}
	if (!db) return { status: 500, error: 'D1 数据库还没有绑定。' };

	const limitKey = `admin:${await sha256(ip)}`;
	if (!(await withinLimit(db, limitKey, LOGIN_LIMIT, LOGIN_WINDOW_SECONDS))) {
		return { status: 429, error: '尝试次数太多，请 15 分钟后再试。' };
	}
	if (!safeEqual(await sha256(password), await sha256(env.ADMIN_PASSWORD))) {
		return { status: 401, error: '管理密码不正确。' };
	}

	await db.prepare('DELETE FROM rate_limits WHERE k = ?').bind(limitKey).run();
	cookies.set(COOKIE_NAME, await signToken(secret, 'admin', MAX_AGE), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure,
		maxAge: MAX_AGE
	});
	return null;
}
