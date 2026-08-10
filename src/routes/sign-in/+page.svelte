<script lang="ts">
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	// 登录改为首页弹窗；保留此路由做兼容跳转
	onMount(() => {
		if (!browser) return;
		const params = new URLSearchParams(window.location.search);
		const redirect = params.get('redirect_url') || params.get('redirect') || '/';
		goto(redirect.startsWith('/') ? `${redirect}${redirect.includes('?') ? '&' : '?'}login=1` : `/?login=1`, {
			replaceState: true
		});
	});
</script>

<svelte:head>
	<title>登录 / 注册 - 贝利真心为你推荐</title>
</svelte:head>

<main class="auth-shell">
	<section class="auth-frame">
		<p>正在打开登录弹窗…</p>
		<a href="/?login=1">如果没有自动跳转，点这里</a>
	</section>
</main>

<style>
	.auth-shell {
		display: grid;
		min-height: 100vh;
		place-items: center;
		background: linear-gradient(180deg, #0b1220 0%, #101827 48%, #0f172a 100%);
		padding: 28px;
		color: #e5e7eb;
	}

	.auth-frame {
		display: grid;
		gap: 12px;
		width: min(100%, 420px);
		border: 1px solid rgba(148, 163, 184, 0.18);
		border-radius: 20px;
		background: #111827;
		padding: 24px;
		text-align: center;
	}

	a {
		color: #5eead4;
		font-weight: 800;
		text-decoration: none;
	}
</style>
