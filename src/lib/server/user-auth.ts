import type { D1Database } from '@cloudflare/workers-types';
import type { Cookies } from '@sveltejs/kit';
import { readToken, signToken } from './crypto';
import { LoginError, type NextripIdentity } from './nextrip';

type Env = App.Platform['env'] | undefined;

const USER_COOKIE = 'ref_user';
const MAX_AGE = 60 * 60 * 24 * 90;
/** email 列是 NOT NULL UNIQUE；只用微信登录、没有邮箱的用户先占个位 */
const NO_EMAIL_PREFIX = 'no-email:';

export type RefUser = {
	id: number;
	email: string;
	display_name: string | null;
	wechat: string | null;
	telegram: string | null;
	crm_uid: string | null;
	vip_status: string;
	vip_started_at: string | null;
};

export function realEmail(user: Pick<RefUser, 'email'>) {
	return user.email.startsWith(NO_EMAIL_PREFIX) ? '' : user.email;
}

export function publicUser(user: RefUser | null) {
	if (!user) return null;
	return {
		id: user.id,
		email: realEmail(user),
		display_name: user.display_name ?? '',
		vip_status: user.vip_status
	};
}

function userSecret(env: Env) {
	return env?.SESSION_SECRET ? `user:${env.SESSION_SECRET}` : null;
}

export async function currentRefUser(cookies: Cookies, db: D1Database | undefined, env: Env) {
	const secret = userSecret(env);
	const token = cookies.get(USER_COOKIE);
	if (!db || !secret || !token) return null;
	const id = Number(await readToken(secret, token));
	return id ? userById(db, id) : null;
}

export async function setUserCookie(cookies: Cookies, userId: number, env: Env, secure: boolean) {
	const secret = userSecret(env);
	if (!secret) throw new LoginError(503, '还没有配置 SESSION_SECRET，暂时不能登录。');
	cookies.set(USER_COOKIE, await signToken(secret, String(userId), MAX_AGE), {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		secure,
		maxAge: MAX_AGE
	});
}

export function clearUserCookie(cookies: Cookies) {
	cookies.delete(USER_COOKIE, { path: '/' });
}

function userById(db: D1Database, id: number) {
	return db.prepare('SELECT * FROM ref_users WHERE id = ?').bind(id).first<RefUser>();
}

/** 先认当前账号，再认以前并进来的账号 */
async function userByAccount(db: D1Database, identity: NextripIdentity) {
	for (const uid of [identity.uid, ...identity.mergedUids]) {
		const user = await db
			.prepare(
				'SELECT u.* FROM ref_identities i JOIN ref_users u ON u.id = i.user_id WHERE i.nxt_uid = ?'
			)
			.bind(uid)
			.first<RefUser>();
		if (user) return user;
	}
	return null;
}

function userByEmail(db: D1Database, email: string) {
	return db.prepare('SELECT * FROM ref_users WHERE lower(email) = ?').bind(email).first<RefUser>();
}

/**
 * 登录：先认下一站账号，再认邮箱。
 * 以前用 Clerk 或密码注册的老用户，第一次用同一个邮箱登录时在「认邮箱」这一步接回原账号。
 */
export async function signInWith(db: D1Database, identity: NextripIdentity) {
	let user = await userByAccount(db, identity);
	let created = false;

	if (user && !realEmail(user) && identity.email) {
		// 先用微信登录、后来在下一站绑了邮箱：这时补上邮箱，或接回那个邮箱的老账号
		user = await userById(db, await linkEmail(db, user, identity));
	}

	if (!user) {
		const email = identity.email || `${NO_EMAIL_PREFIX}${identity.uid}`;
		user = await userByEmail(db, email);
		if (!user) {
			await db
				.prepare(
					`INSERT INTO ref_users (email, password_hash, display_name) VALUES (?, 'nextrip', ?)
					 ON CONFLICT(email) DO NOTHING`
				)
				.bind(email, identity.name || identity.email || '微信用户')
				.run();
			user = await userByEmail(db, email);
			created = true;
		}
		if (!user) throw new LoginError(500, '登录失败，请重试。');
		await db
			.prepare('INSERT OR IGNORE INTO ref_identities (nxt_uid, user_id) VALUES (?, ?)')
			.bind(identity.uid, user.id)
			.run();
	}

	await db
		.prepare('UPDATE ref_users SET last_login_at = CURRENT_TIMESTAMP WHERE id = ?')
		.bind(user.id)
		.run();
	return { user, created };
}

/**
 * 微信登录的用户补绑邮箱。邮箱是老账号的，就把当前这个刚开的微信账号并进去，
 * 这样只用微信登录的老用户也能找回原账号。返回最终使用的用户 id。
 */
export async function linkEmail(db: D1Database, current: RefUser, identity: NextripIdentity) {
	if (realEmail(current)) throw new LoginError(409, '这个账号已经绑定过邮箱了。');
	const owner = (await userByEmail(db, identity.email)) ?? (await userByAccount(db, identity));

	if (!owner || owner.id === current.id) {
		await db.batch([
			db
				.prepare('UPDATE ref_users SET email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
				.bind(identity.email, current.id),
			db
				.prepare('INSERT OR REPLACE INTO ref_identities (nxt_uid, user_id) VALUES (?, ?)')
				.bind(identity.uid, current.id)
		]);
		return current.id;
	}

	await db.batch([
		db.prepare('UPDATE ref_identities SET user_id = ? WHERE user_id = ?').bind(owner.id, current.id),
		db
			.prepare('INSERT OR REPLACE INTO ref_identities (nxt_uid, user_id) VALUES (?, ?)')
			.bind(identity.uid, owner.id),
		db
			.prepare(
				`UPDATE ref_users SET vip_status = 'active', vip_started_at = COALESCE(vip_started_at, ?2)
				 WHERE id = ?1 AND ?3 = 'active'`
			)
			.bind(owner.id, current.vip_started_at, current.vip_status),
		db.prepare('DELETE FROM ref_users WHERE id = ?').bind(current.id),
		db
			.prepare('UPDATE ref_users SET email = ? WHERE id = ? AND email LIKE ?')
			.bind(identity.email, owner.id, `${NO_EMAIL_PREFIX}%`)
	]);
	return owner.id;
}
