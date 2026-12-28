import { buildTags } from '$lib/ref-data';
import { clearAdminCookie, isAdmin, loginAdmin } from '$lib/server/auth';
import { dbFromPlatform, listPublicSites, listSitesByIds, logoVersion } from '$lib/server/db';
import { createSite, deleteSite, intValue, siteFromForm, text, updateSite } from '$lib/server/sites';
import { currentRefUser, publicUser } from '$lib/server/user-auth';
import type { Site } from '$lib/ref-data';
import { fail, redirect, type Actions, type Cookies } from '@sveltejs/kit';

const withoutInlineLogo = (site: Site) =>
	site.logo.startsWith('data:') ? { ...site, logo: '' } : site;

export async function load({ cookies, platform }) {
	const db = dbFromPlatform(platform);
	const loggedIn = await isAdmin(cookies, platform?.env);
	const [listing, cashbackSites, user] = await Promise.all([
		listPublicSites(db, { includeHidden: loggedIn }),
		// 返利活动卡片固定展示这两条，即使它们在列表里被隐藏
		listSitesByIds(db, [2, 1]),
		currentRefUser(cookies, db, platform?.env)
	]);
	// 管理员要编辑 logo 原文，照旧整份下发；访客的 logo 由 /api/logos 单独加载
	const separateLogos = !loggedIn && listing.source === 'd1';
	return {
		...listing,
		sites: separateLogos ? listing.sites.map(withoutInlineLogo) : listing.sites,
		cashbackSites: cashbackSites.map(withoutInlineLogo),
		logoVersion: separateLogos && db ? await logoVersion(db) : '',
		loggedIn,
		user: publicUser(user)
	};
}

/** 管理操作的统一检查。没登录或没有数据库时返回 denied，由 action 直接 return */
async function adminDb(cookies: Cookies, platform: App.Platform | undefined) {
	if (!(await isAdmin(cookies, platform?.env))) {
		return { db: null, denied: fail(401, { error: '请先进入管理模式。' }) };
	}
	const db = dbFromPlatform(platform);
	if (!db) return { db: null, denied: fail(500, { error: 'D1 数据库还没有绑定，暂时不能保存。' }) };
	return { db, denied: null };
}

export const actions: Actions = {
	login: async ({ request, cookies, platform, url, getClientAddress }) => {
		const failed = await loginAdmin({
			password: text(await request.formData(), 'password'),
			ip: getClientAddress(),
			cookies,
			env: platform?.env,
			db: dbFromPlatform(platform),
			secure: url.protocol === 'https:'
		});
		if (failed) return fail(failed.status, { error: failed.error });
		return { success: '已进入管理模式。' };
	},

	logout: async ({ cookies }) => {
		clearAdminCookie(cookies);
		redirect(303, '/');
	},

	createCategory: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const form = await request.formData();
		const name = text(form, 'name');
		if (!name) return fail(400, { error: '分类名称不能为空。' });

		await db
			.prepare(
				`INSERT INTO categories (name, description, sort_order)
				 VALUES (?, ?, ?)
				 ON CONFLICT(name) DO UPDATE SET description = excluded.description, sort_order = excluded.sort_order, updated_at = CURRENT_TIMESTAMP`
			)
			.bind(name, text(form, 'description'), intValue(form, 'sort', 100))
			.run();
		return { success: '分类已保存。' };
	},

	createSite: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const fields = siteFromForm(await request.formData());
		if (!fields.name) return fail(400, { error: '名称不能为空。' });
		if (fields.tags === '[]') {
			fields.tags = JSON.stringify(
				buildTags({
					name: String(fields.name),
					url: String(fields.url),
					desc: String(fields.description),
					catelog: String(fields.category)
				})
			);
		}
		await createSite(db, 'web', fields);
		return { success: '推荐已新增。' };
	},

	updateSite: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const form = await request.formData();
		const fields = siteFromForm(form);
		if (!fields.name) return fail(400, { error: '名称不能为空。' });
		if (!(await updateSite(db, 'web', intValue(form, 'id'), fields))) {
			return fail(404, { error: '没有找到这条推荐。' });
		}
		return { success: '推荐已保存。' };
	},

	removeSite: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		if (!(await deleteSite(db, 'web', intValue(await request.formData(), 'id')))) {
			return fail(404, { error: '没有找到这条推荐。' });
		}
		return { success: '推荐已删除。' };
	}
};
