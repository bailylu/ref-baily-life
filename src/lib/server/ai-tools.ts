import { buildTags } from '$lib/ref-data';
import type { D1Database } from '@cloudflare/workers-types';
import { listCategories } from './db';
import { fetchMetadata } from './metadata';
import {
	createSite,
	deleteSite,
	listChanges,
	undoChange,
	updateSite,
	type Actor,
	type SiteFields,
	type SiteRecord
} from './sites';

type Args = Record<string, unknown>;
type Context = { db: D1Database; actor: Actor };

/** 参数不对或条件不满足。文字会原样给 AI 看，要写清楚怎么改 */
export class ToolError extends Error {}

const linkFields = {
	name: { type: 'string', description: '显示名称，最多 60 字' },
	url: {
		type: 'string',
		description: '推荐链接：完整网址，或站内教程路径（如 /n26-guide）。也可以填邀请码或 #小程序://… 口令，网站会当作文字显示、供访客复制。没有链接的填空字符串'
	},
	category: { type: 'string', description: '分类名称，必须是 list_categories 里已有的' },
	desc: {
		type: 'string',
		description: '说明，最多 500 字。访客点击时会先弹窗显示这段话，适合写奖励条件、优惠码、注意事项'
	},
	tags: { type: 'array', items: { type: 'string' }, maxItems: 8, description: '标签，最多 8 个' },
	alt_url: { type: 'string', description: '备用邀请链接，填了卡片会显示「链接 1 / 链接 2」' },
	tutorial_url: { type: 'string', description: '教程网址或站内路径' },
	logo: { type: 'string', description: '图标网址，https:// 开头。新增时不填会自动从网页获取' },
	sort: { type: 'integer', description: '排序，数字越小越靠前，默认 100' },
	featured: { type: 'boolean', description: '是否精选（加星并排在最前）' },
	hidden: { type: 'boolean', description: '是否隐藏。想先让站长过目，可以设为 true' },
	reminder_qr: { type: 'boolean', description: '说明弹窗里是否显示站长微信二维码' }
};

const idField = { id: { type: 'integer', description: '推荐的 id，从 list_links 获得' } };

function schema(properties: Record<string, unknown>, required: string[] = []) {
	return { type: 'object', properties, required, additionalProperties: false };
}

function idOf(args: Args, key = 'id') {
	const id = args[key];
	if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
		throw new ToolError(`${key} 必须是正整数。`);
	}
	return id;
}

function str(args: Args, key: string, max: number) {
	const value = args[key];
	if (typeof value !== 'string') throw new ToolError(`${key} 必须是文字。`);
	const trimmed = value.trim();
	if (trimmed.length > max) throw new ToolError(`${key} 太长了，最多 ${max} 字。`);
	return trimmed;
}

function link(args: Args, key: string, allowPath = true) {
	const value = str(args, key, 2000);
	if (!value) return '';
	if (allowPath && /^\/(?!\/)[^\s\\]*$/.test(value)) return value;
	let parsed: URL;
	try {
		parsed = new URL(value);
	} catch {
		throw new ToolError(`${key} 不是有效网址，需要 https:// 开头的完整网址。`);
	}
	if (parsed.protocol !== 'https:' || !parsed.hostname.includes('.') || parsed.username) {
		throw new ToolError(`${key} 需要 https:// 开头的完整网址。`);
	}
	return value;
}

/** 主链接比其他网址宽松：站里本来就有 http 网址、邀请码和小程序口令 */
function mainLink(args: Args) {
	const value = str(args, 'url', 2000);
	if (!value || value.startsWith('#') || /^\/(?!\/)[^\s\\]*$/.test(value)) return value;
	const scheme = value.match(/^([a-z][a-z0-9+.-]*):/i)?.[1].toLowerCase();
	const bareHost = /^[a-z0-9-]+(\.[a-z0-9-]+)+(:\d+)?([/?#]\S*)?$/i.test(value);
	if (!bareHost && scheme && scheme !== 'http' && scheme !== 'https') {
		throw new ToolError('url 只支持 http:// 或 https:// 网址。');
	}
	if (!bareHost && !scheme) {
		if (/[/\\]/.test(value)) throw new ToolError('url 不是有效网址，请填完整网址。');
		return value; // 邀请码之类的文字
	}
	const full = bareHost ? `https://${value}` : value;
	try {
		const parsed = new URL(full);
		if (parsed.hostname.includes('.') && !parsed.username && !/\s/.test(full)) return full;
	} catch {
		// 走到下面统一报错
	}
	throw new ToolError('url 不是有效网址，请填完整网址。');
}

const bareUrl = (url: unknown) =>
	String(url ?? '')
		.replace(/^https?:\/\//i, '')
		.replace(/\/$/, '');

async function toFields({ db }: Context, args: Args) {
	const fields: Partial<SiteFields> = {};
	if (args.name !== undefined) {
		fields.name = str(args, 'name', 60);
		if (!fields.name) throw new ToolError('name 不能为空。');
	}
	if (args.url !== undefined) fields.url = mainLink(args);
	if (args.alt_url !== undefined) fields.alt_url = link(args, 'alt_url');
	if (args.tutorial_url !== undefined) fields.tutorial_url = link(args, 'tutorial_url');
	if (args.logo !== undefined) fields.logo = link(args, 'logo', false);
	if (args.desc !== undefined) fields.description = str(args, 'desc', 500);
	if (args.category !== undefined) {
		const names = (await listCategories(db)).map((category) => category.name);
		const category = str(args, 'category', 40);
		if (!names.includes(category)) {
			throw new ToolError(`没有「${category}」这个分类。可选：${names.join('、')}。需要新分类请先用 save_category。`);
		}
		fields.category = category;
	}
	if (args.tags !== undefined) {
		if (!Array.isArray(args.tags) || args.tags.some((tag) => typeof tag !== 'string')) {
			throw new ToolError('tags 必须是文字数组。');
		}
		const tags = [...new Set((args.tags as string[]).map((tag) => tag.trim()).filter(Boolean))];
		if (tags.length > 8 || tags.some((tag) => tag.length > 20)) {
			throw new ToolError('标签最多 8 个，每个最多 20 字。');
		}
		fields.tags = JSON.stringify(tags);
	}
	if (args.sort !== undefined) {
		if (!Number.isInteger(args.sort)) throw new ToolError('sort 必须是整数。');
		fields.sort_order = args.sort as number;
	}
	for (const key of ['featured', 'hidden', 'reminder_qr'] as const) {
		if (args[key] === undefined) continue;
		if (typeof args[key] !== 'boolean') throw new ToolError(`${key} 必须是 true 或 false。`);
		if (key === 'reminder_qr') fields.reminder_qr = args[key] ? '1' : '';
		else fields[key] = args[key] ? 1 : 0;
	}
	return fields;
}

function view(site: SiteRecord) {
	let tags: string[] = [];
	try {
		tags = JSON.parse(String(site.tags || '[]'));
	} catch {
		// 旧数据里的坏标签当作没有
	}
	return {
		id: site.id,
		name: site.name,
		url: site.url,
		category: site.category,
		desc: site.description,
		tags,
		alt_url: site.alt_url || '',
		tutorial_url: site.tutorial_url || '',
		// 内嵌图片有几千字，给 AI 看没有意义
		logo: String(site.logo ?? '').startsWith('data:') ? '（内嵌图片）' : site.logo || '',
		sort: site.sort_order,
		featured: Boolean(site.featured),
		hidden: Boolean(site.hidden),
		reminder_qr: site.reminder_qr === '1'
	};
}

function saved(result: { site: SiteRecord; changeId: number } | null) {
	if (!result) throw new ToolError('没有这个 id 的推荐，请先用 list_links 查一下。');
	return { link: view(result.site), change_id: result.changeId };
}

type Tool = {
	name: string;
	title: string;
	description: string;
	inputSchema: ReturnType<typeof schema>;
	annotations: { readOnlyHint: boolean; destructiveHint?: boolean };
	run: (context: Context, args: Args) => Promise<unknown>;
};

const TOOLS: Tool[] = [
	{
		name: 'list_links',
		title: '查看推荐链接',
		description: '列出推荐站的链接，包括已隐藏的。修改或删除前先用它找到 id。',
		inputSchema: schema({
			query: { type: 'string', description: '关键词，匹配名称、说明、网址和标签' },
			category: { type: 'string', description: '只看某个分类' }
		}),
		annotations: { readOnlyHint: true },
		run: async ({ db }, args) => {
			const query = args.query === undefined ? '' : str(args, 'query', 100).toLowerCase();
			const category = args.category === undefined ? '' : str(args, 'category', 40);
			const { results } = await db
				.prepare('SELECT * FROM sites ORDER BY category, featured DESC, sort_order, id')
				.all<SiteRecord>();
			const links = results.map(view).filter((site) => {
				const haystack = `${site.name} ${site.desc} ${site.url} ${site.alt_url} ${site.tags.join(' ')}`;
				return (
					(!category || site.category === category) &&
					(!query || haystack.toLowerCase().includes(query))
				);
			});
			return { total: links.length, links };
		}
	},
	{
		name: 'add_link',
		title: '新增推荐链接',
		description:
			'新增一条推荐，马上在网站上显示（hidden 为 true 时除外）。同一网址已存在时会拒绝，请改用 update_link。',
		inputSchema: schema(linkFields, ['name', 'url', 'category']),
		annotations: { readOnlyHint: false, destructiveHint: false },
		run: async (context, args) => {
			for (const key of ['name', 'url', 'category']) {
				if (args[key] === undefined) throw new ToolError(`缺少 ${key}。`);
			}
			const fields = await toFields(context, args);
			if (fields.url) {
				const { results } = await context.db
					.prepare('SELECT id, name, url, alt_url FROM sites')
					.all<{ id: number; name: string; url: string; alt_url: string | null }>();
				const wanted = bareUrl(fields.url);
				const existing = results.find(
					(site) => bareUrl(site.url) === wanted || bareUrl(site.alt_url) === wanted
				);
				if (existing) {
					throw new ToolError(`这个网址已经有了：id ${existing.id}「${existing.name}」。请用 update_link 修改它。`);
				}
			}
			if (!fields.logo && /^https?:/.test(String(fields.url))) {
				const icon = (await fetchMetadata(String(fields.url)))?.icon ?? '';
				if (icon.startsWith('https://')) fields.logo = icon;
			}
			fields.tags ??= JSON.stringify(
				buildTags({
					name: String(fields.name),
					url: String(fields.url),
					desc: String(fields.description ?? ''),
					catelog: String(fields.category)
				})
			);
			return saved(await createSite(context.db, context.actor, fields));
		}
	},
	{
		name: 'update_link',
		title: '修改推荐链接',
		description: '修改一条推荐。只传要改的字段，没传的保持不变。返回的 change_id 可用于撤销。',
		inputSchema: schema({ ...idField, ...linkFields }, ['id']),
		annotations: { readOnlyHint: false, destructiveHint: true },
		run: async (context, args) => {
			const id = idOf(args);
			const fields = await toFields(context, args);
			if (!Object.keys(fields).length) throw new ToolError('没有要修改的内容。');
			return saved(await updateSite(context.db, context.actor, id, fields));
		}
	},
	{
		name: 'delete_link',
		title: '删除推荐链接',
		description:
			'删除一条推荐。只在站长明确要求删除时使用；只是暂时下架请用 update_link 把 hidden 设为 true。误删可用 undo_change 恢复。',
		inputSchema: schema(idField, ['id']),
		annotations: { readOnlyHint: false, destructiveHint: true },
		run: async (context, args) =>
			saved(await deleteSite(context.db, context.actor, idOf(args)))
	},
	{
		name: 'list_categories',
		title: '查看分类',
		description: '列出所有分类及说明。',
		inputSchema: schema({}),
		annotations: { readOnlyHint: true },
		run: async ({ db }) => ({ categories: await listCategories(db) })
	},
	{
		name: 'save_category',
		title: '新增或修改分类',
		description: '新增分类；同名分类已存在时更新它的说明和排序。',
		inputSchema: schema(
			{
				name: { type: 'string', description: '分类名称' },
				description: { type: 'string', description: '一句话说明' },
				sort: { type: 'integer', description: '排序，数字越小越靠前' }
			},
			['name', 'description', 'sort']
		),
		annotations: { readOnlyHint: false, destructiveHint: true },
		run: async ({ db }, args) => {
			const name = str(args, 'name', 40);
			if (!name) throw new ToolError('name 不能为空。');
			if (!Number.isInteger(args.sort)) throw new ToolError('sort 必须是整数。');
			await db
				.prepare(
					`INSERT INTO categories (name, description, sort_order) VALUES (?, ?, ?)
					 ON CONFLICT(name) DO UPDATE SET description = excluded.description,
					   sort_order = excluded.sort_order, updated_at = CURRENT_TIMESTAMP`
				)
				.bind(name, str(args, 'description', 100), args.sort)
				.run();
			return { categories: await listCategories(db) };
		}
	},
	{
		name: 'list_changes',
		title: '查看改动记录',
		description: '列出最近对推荐链接的改动（网页后台和 AI 的都有），用来找 change_id。',
		inputSchema: schema({ limit: { type: 'integer', minimum: 1, maximum: 100 } }),
		annotations: { readOnlyHint: true },
		run: async ({ db }, args) => {
			const limit = args.limit === undefined ? 20 : idOf(args, 'limit');
			return { changes: await listChanges(db, Math.min(limit, 100)) };
		}
	},
	{
		name: 'undo_change',
		title: '撤销改动',
		description: '撤销一次新增、修改或删除。那条推荐后来又改过的话不能撤销。',
		inputSchema: schema({ change_id: { type: 'integer' } }, ['change_id']),
		annotations: { readOnlyHint: false, destructiveHint: true },
		run: async ({ db, actor }, args) => {
			const result = await undoChange(db, actor, idOf(args, 'change_id'));
			if (result.error !== undefined) throw new ToolError(result.error);
			return {
				link: result.site ? view(result.site) : null,
				note: result.site ? '已恢复成改动前的样子。' : '已移除新增的这条推荐。',
				change_id: result.changeId
			};
		}
	}
];

export const toolList = TOOLS.map(({ run, ...tool }) => tool);

export function findTool(name: unknown) {
	return TOOLS.find((tool) => tool.name === name);
}
