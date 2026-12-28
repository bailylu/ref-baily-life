import type { D1Database } from '@cloudflare/workers-types';
import { sha256 } from './crypto';

const KEY_RE = /^refk_[0-9a-f]{48}$/;

export type AiKey = { id: number; label: string; created_at: string; last_used_at: string | null };

export async function listAiKeys(db: D1Database) {
	return (
		await db
			.prepare('SELECT id, label, created_at, last_used_at FROM ai_keys ORDER BY id DESC')
			.all<AiKey>()
	).results;
}

/** 返回明文钥匙，只有这一次机会看到 */
export async function createAiKey(db: D1Database, label: string) {
	const bytes = crypto.getRandomValues(new Uint8Array(24));
	const key = `refk_${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
	await db
		.prepare('INSERT INTO ai_keys (label, key_hash) VALUES (?, ?)')
		.bind(label.slice(0, 30) || '我的 AI', await sha256(key))
		.run();
	return key;
}

export async function revokeAiKey(db: D1Database, id: number) {
	await db.prepare('DELETE FROM ai_keys WHERE id = ?').bind(id).run();
}

export async function verifyAiKey(db: D1Database, key: string) {
	if (!KEY_RE.test(key)) return null;
	return db
		.prepare(
			'UPDATE ai_keys SET last_used_at = CURRENT_TIMESTAMP WHERE key_hash = ? RETURNING id, label'
		)
		.bind(await sha256(key))
		.first<{ id: number; label: string }>();
}
