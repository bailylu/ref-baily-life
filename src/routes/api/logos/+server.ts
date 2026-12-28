import { dbFromPlatform, listInlineLogos } from '$lib/server/db';
import { json } from '@sveltejs/kit';

// 网址里带版本号，内容变了网址就变，所以可以放心长期缓存
export async function GET({ platform }) {
	const db = dbFromPlatform(platform);
	if (!db) return json({});
	return json(await listInlineLogos(db), {
		headers: { 'cache-control': 'public, max-age=31536000, immutable' }
	});
}
