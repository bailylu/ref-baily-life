import { redirect } from '@sveltejs/kit';

// 登录、注册都在首页弹窗里完成；保留旧网址做跳转
export function GET() {
	redirect(303, '/?login=1');
}
