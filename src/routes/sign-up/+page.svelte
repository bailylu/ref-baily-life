<script lang="ts">
	import ClerkAuth from '$lib/ClerkAuth.svelte';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>注册 - 贝利真心为你推荐</title>
</svelte:head>

<main class="auth-shell">
	<section class="auth-frame">
		<a class="auth-close" href="/" aria-label="关闭注册窗口">×</a>
		<a class="brand-link" href="/">贝利卡管家</a>
		<h1>创建账号后继续使用</h1>
		{#if data.clerkConfigured}
			<ClerkAuth mode="sign-up" publishableKey={data.clerkPublishableKey} />
		{:else}
			<p class="config-warning">Clerk 环境变量尚未配置完整。</p>
		{/if}
	</section>
</main>

<style>
	.auth-shell {
		position: relative;
		display: grid;
		min-height: 100vh;
		place-items: center;
		overflow: hidden;
		background:
			linear-gradient(rgba(15, 23, 42, 0.76), rgba(15, 23, 42, 0.84)),
			linear-gradient(135deg, #0f172a, #14532d 60%, #7c2d12);
		padding: 28px;
	}

	.auth-shell::after {
		position: absolute;
		inset: 0;
		content: '';
		background:
			radial-gradient(circle at 78% 34%, rgba(234, 179, 8, 0.18), transparent 22%),
			radial-gradient(circle at 26% 54%, rgba(37, 99, 235, 0.16), transparent 24%);
		backdrop-filter: blur(8px);
	}

	.auth-frame {
		position: relative;
		z-index: 1;
		width: min(100%, 440px);
		border-radius: 30px;
		background: #ffffff;
		padding: 24px 18px 14px;
		box-shadow: 0 30px 90px rgba(2, 6, 23, 0.34);
	}

	.auth-close {
		position: absolute;
		top: 22px;
		right: 22px;
		display: grid;
		width: 42px;
		height: 42px;
		place-items: center;
		border-radius: 999px;
		background: #eef3fb;
		color: #475569;
		font-size: 24px;
		font-weight: 700;
		text-decoration: none;
	}

	.brand-link {
		color: #2563eb;
		font-size: 14px;
		font-weight: 850;
		text-decoration: none;
	}

	h1 {
		margin: 8px 0 14px;
		color: #0f172a;
		font-size: 26px;
		line-height: 1.15;
	}

	.config-warning {
		border-radius: 12px;
		background: #fef2f2;
		color: #991b1b;
		padding: 14px;
	}

	@media (max-width: 680px) {
		.auth-shell {
			align-items: start;
			padding: 18px;
		}

		.auth-frame {
			margin-top: 24px;
			border-radius: 24px;
			padding: 24px 18px 18px;
		}

		.auth-close {
			top: 16px;
			right: 16px;
			width: 38px;
			height: 38px;
		}

		h1 {
			padding-right: 44px;
			font-size: 24px;
		}
	}
</style>
