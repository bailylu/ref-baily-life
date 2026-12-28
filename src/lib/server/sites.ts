import { categoryNames } from '$lib/ref-data';
import type { D1Database } from '@cloudflare/workers-types';

/** sites 表里可以编辑的列。网页后台和 AI 接口都走这里，每次改动都会留一条可撤销的记录 */
const COLUMNS = [
	'name',
	'url',
	'logo',
	'catelog',
	'description',
	'sort_order',
	'hidden',
	'category',
	'tags',
	'featured',
	'reminder_qr',
	'tutorial_url',
	'alt_url'
] as const;

export type SiteFields = Record<(typeof COLUMNS)[number], string | number>;
export type SiteRecord = SiteFields & { id: number };
export type Actor = 'web' | `ai:${string}`;

const DEFAULTS: SiteFields = {
	name: '',
	url: '',
	logo: '',
	catelog: '',
	description: '',
	sort_order: 100,
	hidden: 0,
	category: '数字服务与好物',
	tags: '[]',
	featured: 0,
	reminder_qr: '',
	tutorial_url: '',
	alt_url: ''
};

export function getSite(db: D1Database, id: number) {
	return db
		.prepare(`SELECT id, ${COLUMNS.join(', ')} FROM sites WHERE id = ?`)
		.bind(id)
		.first<SiteRecord>();
}

async function logChange(
	db: D1Database,
	actor: Actor,
	action: string,
	siteId: number,
	before: SiteRecord | null,
	after: SiteRecord | null
) {
	const row = await db
		.prepare(
			`INSERT INTO site_changes (actor, action, site_id, before_json, after_json)
			 VALUES (?, ?, ?, ?, ?) RETURNING id`
		)
		.bind(actor, action, siteId, before && JSON.stringify(before), after && JSON.stringify(after))
		.first<{ id: number }>();
	return row?.id ?? 0;
}

async function insertSite(db: D1Database, fields: SiteFields, id: number | null = null) {
	const row = await db
		.prepare(
			`INSERT INTO sites (id, ${COLUMNS.join(', ')})
			 VALUES (?, ${COLUMNS.map(() => '?').join(', ')}) RETURNING id`
		)
		.bind(id, ...COLUMNS.map((column) => fields[column]))
		.first<{ id: number }>();
	return row!.id;
}

/** 只写传进来的列，同时进行的其他修改不会被旧值盖掉 */
async function writeSite(db: D1Database, id: number, fields: Partial<SiteFields>) {
	const columns = COLUMNS.filter((column) => fields[column] !== undefined);
	await db
		.prepare(
			`UPDATE sites SET ${columns.map((column) => `${column} = ?`).join(', ')}, updated_at = CURRENT_TIMESTAMP
			 WHERE id = ?`
		)
		.bind(...columns.map((column) => fields[column]!), id)
		.run();
}

export async function createSite(db: D1Database, actor: Actor, fields: Partial<SiteFields>) {
	const full = { ...DEFAULTS, ...fields };
	full.catelog = full.category;
	const id = await insertSite(db, full);
	const site = (await getSite(db, id))!;
	return { site, changeId: await logChange(db, actor, 'create', id, null, site) };
}

/** 只改传进来的字段，其余保持原样。找不到返回 null */
export async function updateSite(
	db: D1Database,
	actor: Actor,
	id: number,
	patch: Partial<SiteFields>
) {
	const before = await getSite(db, id);
	if (!before) return null;
	await writeSite(db, id, {
		...patch,
		...(patch.category === undefined ? {} : { catelog: patch.category })
	});
	const site = (await getSite(db, id))!;
	return { site, changeId: await logChange(db, actor, 'update', id, before, site) };
}

export async function deleteSite(db: D1Database, actor: Actor, id: number) {
	const before = await getSite(db, id);
	if (!before) return null;
	await db.prepare('DELETE FROM sites WHERE id = ?').bind(id).run();
	return { site: before, changeId: await logChange(db, actor, 'delete', id, before, null) };
}

export async function listChanges(db: D1Database, limit: number) {
	const result = await db
		.prepare(
			`SELECT id, actor, action, site_id, created_at,
			        COALESCE(json_extract(after_json, '$.name'), json_extract(before_json, '$.name')) AS name
			 FROM site_changes ORDER BY id DESC LIMIT ?`
		)
		.bind(limit)
		.all<{
			id: number;
			actor: string;
			action: string;
			site_id: number;
			created_at: string;
			name: string;
		}>();
	return result.results;
}

/** 撤销一次改动。之后又被改过的不撤，免得把后来的修改一起冲掉 */
export async function undoChange(db: D1Database, actor: Actor, changeId: number) {
	const change = await db
		.prepare('SELECT site_id, before_json, after_json FROM site_changes WHERE id = ?')
		.bind(changeId)
		.first<{ site_id: number; before_json: string | null; after_json: string | null }>();
	if (!change) return { error: '没有这条改动记录。' };

	const current = await getSite(db, change.site_id);
	if ((current ? JSON.stringify(current) : null) !== change.after_json) {
		return { error: '这条推荐后来又改过，不能直接撤销。请先看最新内容，再手动修改。' };
	}
	const before = change.before_json ? (JSON.parse(change.before_json) as SiteRecord) : null;
	if (!before) await db.prepare('DELETE FROM sites WHERE id = ?').bind(change.site_id).run();
	else if (current) await writeSite(db, change.site_id, before);
	else await insertSite(db, before, change.site_id);

	return {
		site: before,
		changeId: await logChange(db, actor, 'undo', change.site_id, current, before)
	};
}

/* ── 网页表单 ── */

export function text(form: FormData, key: string) {
	return String(form.get(key) ?? '').trim();
}

export function intValue(form: FormData, key: string, fallback = 0) {
	const parsed = Number.parseInt(text(form, key), 10);
	return Number.isFinite(parsed) ? parsed : fallback;
}

function flag(form: FormData, key: string) {
	return form.get(key) === 'on' || form.get(key) === '1';
}

export function parseTags(value: string) {
	return value
		.split(/[,，\n]/)
		.map((tag) => tag.trim())
		.filter(Boolean)
		.slice(0, 8);
}

export function siteFromForm(form: FormData): Partial<SiteFields> {
	return {
		name: text(form, 'name'),
		url: text(form, 'url'),
		logo: text(form, 'logo'),
		description: text(form, 'desc'),
		sort_order: intValue(form, 'sort', 100),
		hidden: flag(form, 'hidden') ? 1 : 0,
		category: text(form, 'category') || categoryNames.at(-1)!,
		tags: JSON.stringify(parseTags(text(form, 'tags'))),
		featured: flag(form, 'featured') ? 1 : 0,
		reminder_qr: flag(form, 'reminder_qr') ? '1' : '',
		tutorial_url: text(form, 'tutorial_url'),
		// /admin 的表单没有备用链接这一栏，不能把已有的冲掉
		...(form.has('alt_url') ? { alt_url: text(form, 'alt_url') } : {})
	};
}
