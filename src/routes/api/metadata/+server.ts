import { isAdmin } from '$lib/server/auth';
import { fetchMetadata } from '$lib/server/metadata';
import { json } from '@sveltejs/kit';

export async function GET({ url, cookies, platform }) {
	// 只给后台编辑用：不限制的话，谁都能拿这个接口代抓任意网页
	if (!(await isAdmin(cookies, platform?.env))) return json({ error: '请先登录。' }, { status: 401 });
	const target = url.searchParams.get('url')?.trim();
	const metadata = target ? await fetchMetadata(target) : null;
	return metadata ? json(metadata) : json({ error: 'invalid url' }, { status: 400 });
}
