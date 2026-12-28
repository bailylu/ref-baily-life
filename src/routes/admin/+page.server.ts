import { createAiKey, listAiKeys, revokeAiKey } from '$lib/server/ai-keys';
import { clearAdminCookie, isAdmin, loginAdmin } from '$lib/server/auth';
import { dbFromPlatform, listAdminSites, listCategories } from '$lib/server/db';
import { createSite, deleteSite, intValue, siteFromForm, text, updateSite } from '$lib/server/sites';
import { fail, redirect, type Cookies } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ cookies, platform }) => {
	const db = dbFromPlatform(platform);
	const loggedIn = await isAdmin(cookies, platform?.env);
	return {
		loggedIn,
		configured: Boolean(platform?.env?.ADMIN_PASSWORD && platform.env.SESSION_SECRET),
		hasDb: Boolean(db),
		categories: (await listCategories(db)).map((category) => category.name),
		sites: loggedIn ? await listAdminSites(db) : [],
		aiKeys: loggedIn && db ? await listAiKeys(db) : []
	};
};

async function adminDb(cookies: Cookies, platform: App.Platform | undefined) {
	if (!(await isAdmin(cookies, platform?.env))) {
		return { db: null, denied: fail(401, { error: '请先登录。' }) };
	}
	const db = dbFromPlatform(platform);
	if (!db) return { db: null, denied: fail(500, { error: 'D1 数据库还没有绑定，暂时不能管理。' }) };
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
		redirect(303, '/admin');
	},

	logout: async ({ cookies }) => {
		clearAdminCookie(cookies);
		redirect(303, '/admin');
	},

	create: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const fields = siteFromForm(await request.formData());
		if (!fields.name) return fail(400, { error: '名称不能为空。' });
		await createSite(db, 'web', fields);
		return { success: '已新增推荐。' };
	},

	update: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const form = await request.formData();
		const fields = siteFromForm(form);
		if (!fields.name) return fail(400, { error: '名称不能为空。' });
		if (!(await updateSite(db, 'web', intValue(form, 'id'), fields))) {
			return fail(404, { error: '没有找到这条推荐。' });
		}
		return { success: '已保存修改。' };
	},

	remove: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		if (!(await deleteSite(db, 'web', intValue(await request.formData(), 'id')))) {
			return fail(404, { error: '没有找到这条推荐。' });
		}
		return { success: '已删除推荐。' };
	},

	createKey: async ({ request, cookies, platform, url }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		const key = await createAiKey(db, text(await request.formData(), 'label'));
		return { success: '钥匙已生成，请马上复制下面的网址。', mcpUrl: `${url.origin}/mcp/${key}` };
	},

	revokeKey: async ({ request, cookies, platform }) => {
		const { db, denied } = await adminDb(cookies, platform);
		if (!db) return denied;
		await revokeAiKey(db, intValue(await request.formData(), 'id'));
		return { success: '钥匙已停用。' };
	}
};
