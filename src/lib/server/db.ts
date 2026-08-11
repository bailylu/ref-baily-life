import {
	categories as fallbackCategories,
	fallbackAllSites,
	fallbackSites,
	settings,
	type Category,
	type CategoryName,
	type Site
} from '$lib/ref-data';
import type { D1Database } from '@cloudflare/workers-types';

type SiteRow = {
	id: number;
	name: string;
	url: string;
	logo: string | null;
	catelog: string | null;
	description: string | null;
	sort_order: number;
	hidden: number;
	category: CategoryName;
	tags: string | null;
	featured: number;
	reminder_qr: string | null;
	tutorial_url: string | null;
	alt_url: string | null;
};

export function dbFromPlatform(platform: App.Platform | undefined) {
	return platform?.env?.DB;
}

function rowToSite(row: SiteRow): Site {
	let tags: string[] = [];
	try {
		tags = row.tags ? JSON.parse(row.tags) : [];
	} catch {
		tags = [];
	}

	return {
		id: row.id,
		name: row.name,
		url: row.url,
		logo: row.logo ?? '',
		catelog: row.catelog ?? row.category,
		desc: row.description ?? '',
		sort: row.sort_order,
		hide: row.hidden,
		category: row.category,
		tags,
		featured: row.featured,
		showReminderQr: row.reminder_qr === '1',
		tutorialUrl: row.tutorial_url ?? '',
		altUrl: row.alt_url ?? ''
	};
}

export async function listPublicSites(db: D1Database | undefined, options: { includeHidden?: boolean } = {}) {
	if (!db) {
		return {
			sites: options.includeHidden ? fallbackAllSites : fallbackSites,
			categories: fallbackCategories,
			settings,
			source: 'fallback' as const
		};
	}

	try {
		const hiddenFilter = options.includeHidden ? '' : 'WHERE hidden = 0';
		const [sitesResult, categoriesResult] = await Promise.all([
			db
			.prepare(
				`SELECT id, name, url, logo, catelog, description, sort_order, hidden, category, tags, featured, reminder_qr, tutorial_url, alt_url
				 FROM sites
				 ${hiddenFilter}
				 ORDER BY featured DESC, sort_order ASC, id ASC`
			)
			.all<SiteRow>(),
			listCategoriesResult(db)
		]);
		return {
			sites: sitesResult.results.map(rowToSite),
			categories: categoriesResult,
			settings,
			source: 'd1' as const
		};
	} catch {
		return {
			sites: options.includeHidden ? fallbackAllSites : fallbackSites,
			categories: fallbackCategories,
			settings,
			source: 'fallback' as const
		};
	}
}

async function listCategoriesResult(db: D1Database) {
	try {
		const result = await db
			.prepare('SELECT name, description, sort_order FROM categories ORDER BY sort_order ASC, id ASC')
			.all<{ name: string; description: string | null; sort_order: number }>();
		if (result.results.length) {
			return result.results.map((row) => ({
				name: row.name,
				description: row.description ?? '',
				sort: row.sort_order
			})) satisfies Category[];
		}
	} catch {
		// The categories table is added by a later migration, so older local DBs can fall back.
	}
	return fallbackCategories;
}

export async function listCategories(db: D1Database | undefined) {
	if (!db) return fallbackCategories;
	return listCategoriesResult(db);
}

/**
 * 按 id 取站点，忽略 hidden。
 * 首页返利活动卡片用它，这样两条返利入口可以从分类列表里隐藏，卡片照常展示。
 */
export async function listSitesByIds(db: D1Database | undefined, ids: number[]) {
	if (!db || !ids.length) return [];
	const placeholders = ids.map(() => '?').join(',');
	try {
		const result = await db
			.prepare(
				`SELECT id, name, url, logo, catelog, description, sort_order, hidden, category, tags, featured, reminder_qr, tutorial_url, alt_url
				 FROM sites
				 WHERE id IN (${placeholders})`
			)
			.bind(...ids)
			.all<SiteRow>();
		const bySiteId = new Map(result.results.map((row) => [row.id, rowToSite(row)]));
		return ids.map((id) => bySiteId.get(id)).filter((site): site is Site => Boolean(site));
	} catch {
		return [];
	}
}

export async function listAdminSites(db: D1Database | undefined) {
	if (!db) return [];
	const result = await db
		.prepare(
			`SELECT id, name, url, logo, catelog, description, sort_order, hidden, category, tags, featured, reminder_qr, tutorial_url, alt_url
			 FROM sites
			 ORDER BY hidden ASC, category ASC, sort_order ASC, id ASC`
		)
		.all<SiteRow>();
	return result.results.map(rowToSite);
}
