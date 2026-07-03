<script lang="ts">
	import { loadClerkJSScript, loadClerkUIScript } from '@clerk/shared/loadClerkJsScript';
	import { onDestroy, onMount } from 'svelte';

	type ClerkMode = 'sign-in' | 'sign-up';

	let {
		mode,
		publishableKey,
		afterSignInUrl = '/',
		afterSignUpUrl = '/'
	}: {
		mode: ClerkMode;
		publishableKey: string;
		afterSignInUrl?: string;
		afterSignUpUrl?: string;
	} = $props();

	let mountNode = $state<HTMLDivElement | null>(null);
	let status = $state('正在加载登录组件...');
	let localProductionOrigin = $state(false);
	let clerk: any = null;

	function errorMessage(error: unknown) {
		if (error instanceof Error) return error.message;
		if (error && typeof error === 'object') {
			const details = Object.getOwnPropertyNames(error)
				.map((key) => {
					const value = (error as Record<string, unknown>)[key];
					if (typeof value === 'string' || typeof value === 'number') return `${key}: ${value}`;
					if (Array.isArray(value)) return `${key}: ${JSON.stringify(value)}`;
					return '';
				})
				.filter(Boolean)
				.join('；');
			return details || Object.prototype.toString.call(error);
		}
		return String(error);
	}

	onMount(async () => {
		if (!mountNode) return;
		if (!publishableKey) {
			status = 'Clerk Publishable Key 尚未配置。';
			return;
		}
		localProductionOrigin =
			publishableKey.startsWith('pk_live_') &&
			['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
		if (localProductionOrigin) {
			status = '';
			return;
		}

		try {
			const scriptOptions = {
				publishableKey,
				__internal_clerkJSVersion: '6.16.1',
				__internal_clerkUIVersion: '1.16.1'
			};
			await loadClerkJSScript(scriptOptions);
			await loadClerkUIScript(scriptOptions);
			clerk = window.Clerk;
			if (!clerk) throw new Error('Clerk script loaded without window.Clerk');
			await clerk.load({
				signInUrl: '/sign-in',
				signUpUrl: '/sign-up',
				clerkUICtor: window.__internal_ClerkUICtor
			});
			status = '';

			if (mode === 'sign-up') {
				clerk.mountSignUp(mountNode, {
					forceRedirectUrl: afterSignUpUrl,
					fallbackRedirectUrl: afterSignUpUrl,
					signInForceRedirectUrl: afterSignInUrl,
					signInFallbackRedirectUrl: afterSignInUrl,
					signInUrl: '/sign-in'
				});
			} else {
				clerk.mountSignIn(mountNode, {
					forceRedirectUrl: afterSignInUrl,
					fallbackRedirectUrl: afterSignInUrl,
					signUpForceRedirectUrl: afterSignUpUrl,
					signUpFallbackRedirectUrl: afterSignUpUrl,
					signUpUrl: '/sign-up'
				});
			}
		} catch (error) {
			console.error('Clerk auth failed to load', error);
			status = `Clerk 登录组件加载失败：${errorMessage(error)}`;
		}
	});

	onDestroy(() => {
		if (!clerk || !mountNode) return;
		if (mode === 'sign-up') {
			clerk.unmountSignUp?.(mountNode);
		} else {
			clerk.unmountSignIn?.(mountNode);
		}
	});
</script>

<div bind:this={mountNode} class="clerk-auth-mount" class:local-hidden={localProductionOrigin}></div>
{#if localProductionOrigin}
	<div class="local-auth-note">
		<strong>请在线上域名登录</strong>
		<p>当前是本地预览地址，生产 Clerk 域名只允许 baily.life 域名加载登录组件。</p>
		<a href="https://ref.baily.life/sign-in">打开线上登录</a>
	</div>
{/if}
{#if status}
	<p class="clerk-auth-status">{status}</p>
{/if}

<style>
	.clerk-auth-mount {
		display: grid;
		min-height: 454px;
		place-items: center;
	}

	.clerk-auth-mount.local-hidden {
		display: none;
	}

	.clerk-auth-mount :global(.cl-rootBox) {
		margin: 0 auto;
	}

	.clerk-auth-mount :global(.cl-card),
	.clerk-auth-mount :global(.cl-cardBox) {
		margin: 0 auto;
	}

	.clerk-auth-mount :global(.cl-internal-b3fm6y) {
		display: none;
	}

	.clerk-auth-status {
		margin: 20px 0 0;
		color: #64748b;
		text-align: center;
	}

	.local-auth-note {
		display: grid;
		gap: 12px;
		margin-top: 28px;
		border: 1px solid #dbe3ef;
		border-radius: 16px;
		background: #f8fafc;
		padding: 18px;
		color: #334155;
		text-align: center;
	}

	.local-auth-note strong {
		color: #111827;
		font-size: 18px;
	}

	.local-auth-note p {
		margin: 0;
		font-size: 14px;
		line-height: 1.55;
	}

	.local-auth-note a {
		display: inline-flex;
		justify-self: center;
		border-radius: 8px;
		background: #111827;
		color: #ffffff;
		padding: 10px 14px;
		font-size: 14px;
		font-weight: 800;
		text-decoration: none;
	}
</style>
