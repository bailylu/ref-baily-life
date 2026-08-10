<script lang="ts">
	import { loadClerkJSScript, loadClerkUIScript } from '@clerk/shared/loadClerkJsScript';
	import { onDestroy, onMount } from 'svelte';

	type ClerkMode = 'sign-in' | 'sign-up';

	let {
		mode = 'sign-in',
		publishableKey,
		afterSignInUrl = '/',
		afterSignUpUrl = '/'
	}: {
		mode?: ClerkMode;
		publishableKey: string;
		afterSignInUrl?: string;
		afterSignUpUrl?: string;
	} = $props();

	let mountNode = $state<HTMLDivElement | null>(null);
	let status = $state('正在加载登录组件...');
	let localProductionOrigin = $state(false);
	let clerk: any = null;

	const zhCN = {
		locale: 'zh-CN',
		socialButtonsBlockButton: '使用第三方账号继续',
		dividerText: '或者',
		formFieldLabel__emailAddress: '电子邮件地址',
		formFieldLabel__password: '密码',
		formFieldPlaceholder__emailAddress: '请输入您的电子邮件地址',
		formFieldPlaceholder__password: '请输入密码',
		formFieldInputPlaceholder__emailAddress: '请输入您的电子邮件地址',
		formButtonPrimary: '继续',
		backButton: '返回',
		badge__lastUsedWithIdentifier: '上次使用',
		footerActionLink__useAnotherMethod: '使用其他方式',
		formResendCodeLink: '重新发送验证码',
		signIn: {
			start: {
				title: '登录贝利推荐',
				titleCombined: '登录或注册',
				subtitle: '欢迎回来，登录后继续使用推荐站。',
				subtitleCombined: '未注册的邮箱会自动注册。',
				actionText: '还没有账号？',
				actionLink: '注册'
			},
			password: {
				title: '输入密码',
				subtitle: '欢迎回来！请输入密码继续',
				actionLink: '忘记密码？'
			},
			emailCode: {
				title: '查看您的电子邮件',
				subtitle: '继续使用贝利推荐',
				formTitle: '验证码',
				resendButton: '没有收到验证码？重新发送'
			},
			emailCodeMfa: {
				title: '查看您的电子邮件',
				subtitle: '继续使用贝利推荐',
				formTitle: '验证码',
				resendButton: '没有收到验证码？重新发送'
			},
			alternativeMethods: {
				title: '使用其他方式',
				actionLink: '获取帮助',
				actionText: '没有这些？'
			},
			newDeviceVerificationNotice: '您正在从新设备登录。为了保护账户安全，需要完成验证。'
		},
		signUp: {
			start: {
				title: '注册贝利推荐',
				titleCombined: '登录或注册',
				subtitle: '创建账号后即可继续使用推荐站。',
				subtitleCombined: '未注册的邮箱会自动注册。',
				actionText: '已经有账号了？',
				actionLink: '登录'
			},
			emailCode: {
				title: '验证您的邮箱',
				subtitle: '继续使用贝利推荐',
				formTitle: '验证码',
				formSubtitle: '输入发送到您邮箱的验证码',
				resendButton: '重新发送验证码'
			}
		},
		userButton: { action__signOut: '退出登录', action__manageAccount: '管理账号' },
		unstable__errors: {
			form_password_pwned: '该密码出现在数据泄露记录中，请换一个更安全的密码',
			form_password_length_too_short: '密码长度不够，请使用更长的密码',
			form_identifier_not_found: '找不到该邮箱对应的账号',
			form_password_incorrect: '密码错误，请重试',
			form_identifier_exists: '该邮箱已注册',
			form_code_incorrect: '验证码错误',
			verification_expired: '验证码已过期，请重新发送',
			verification_failed: '验证码错误，请重试'
		}
	};

	const appearance = {
		variables: {
			colorPrimary: '#2dd4bf',
			colorBackground: '#111827',
			colorInputBackground: '#0f172a',
			colorInputText: '#e5e7eb',
			colorText: '#e5e7eb',
			colorTextSecondary: '#94a3b8',
			colorNeutral: '#94a3b8',
			colorDanger: '#f87171',
			borderRadius: '12px',
			fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif'
		},
		elements: {
			rootBox: 'ref-cl-root',
			card: 'ref-cl-card',
			headerTitle: 'ref-cl-title',
			headerSubtitle: 'ref-cl-subtitle',
			socialButtonsBlockButton: 'ref-cl-social',
			formFieldLabel: 'ref-cl-label',
			formFieldInput: 'ref-cl-input',
			formButtonPrimary: 'ref-cl-primary',
			footerActionLink: 'ref-cl-link',
			formResendCodeLink: 'ref-cl-link',
			dividerLine: 'ref-cl-divider',
			dividerText: 'ref-cl-divider-text'
		}
	};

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
				signUpUrl: '/sign-in',
				localization: zhCN,
				appearance,
				clerkUICtor: window.__internal_ClerkUICtor
			});
			status = '';

			// 登录 / 注册合并：统一用 SignIn + withSignUp
			clerk.mountSignIn(mountNode, {
				withSignUp: true,
				forceRedirectUrl: afterSignInUrl,
				fallbackRedirectUrl: afterSignInUrl,
				signUpForceRedirectUrl: afterSignUpUrl,
				signUpFallbackRedirectUrl: afterSignUpUrl,
				signUpUrl: '/sign-in',
				appearance
			});
		} catch (error) {
			console.error('Clerk auth failed to load', error);
			status = `Clerk 登录组件加载失败：${errorMessage(error)}`;
		}
	});

	onDestroy(() => {
		if (!clerk || !mountNode) return;
		clerk.unmountSignIn?.(mountNode);
		clerk.unmountSignUp?.(mountNode);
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
		display: block;
		min-height: 0;
		width: 100%;
	}

	.clerk-auth-mount.local-hidden {
		display: none;
	}

	.clerk-auth-mount :global(.cl-rootBox),
	.clerk-auth-mount :global(.ref-cl-root) {
		margin: 0 auto;
		width: 100%;
	}

	.clerk-auth-mount :global(.cl-card),
	.clerk-auth-mount :global(.cl-cardBox),
	.clerk-auth-mount :global(.ref-cl-card) {
		margin: 0 auto;
		width: 100%;
		max-width: 100%;
		background: transparent !important;
		border: 0 !important;
		box-shadow: none !important;
	}

	.clerk-auth-mount :global(.cl-headerTitle),
	.clerk-auth-mount :global(.ref-cl-title) {
		color: #f8fafc !important;
		font-weight: 850 !important;
	}

	.clerk-auth-mount :global(.cl-headerSubtitle),
	.clerk-auth-mount :global(.ref-cl-subtitle),
	.clerk-auth-mount :global(.cl-dividerText),
	.clerk-auth-mount :global(.cl-footerActionText) {
		color: #94a3b8 !important;
	}

	.clerk-auth-mount :global(.cl-formFieldLabel),
	.clerk-auth-mount :global(.ref-cl-label) {
		color: #e2e8f0 !important;
		font-weight: 700 !important;
	}

	.clerk-auth-mount :global(.cl-input),
	.clerk-auth-mount :global(.cl-formFieldInput),
	.clerk-auth-mount :global(.ref-cl-input) {
		background: #0f172a !important;
		border: 1px solid rgba(148, 163, 184, 0.28) !important;
		color: #e5e7eb !important;
		border-radius: 12px !important;
	}

	.clerk-auth-mount :global(.cl-input:focus),
	.clerk-auth-mount :global(.cl-formFieldInput:focus) {
		border-color: #2dd4bf !important;
		box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.18) !important;
	}

	.clerk-auth-mount :global(.cl-formButtonPrimary),
	.clerk-auth-mount :global(.ref-cl-primary) {
		background: linear-gradient(180deg, #5eead4, #2dd4bf) !important;
		color: #042f2e !important;
		border: 0 !important;
		font-weight: 850 !important;
		border-radius: 12px !important;
		box-shadow: 0 10px 28px rgba(45, 212, 191, 0.22) !important;
	}

	.clerk-auth-mount :global(.cl-socialButtonsBlockButton),
	.clerk-auth-mount :global(.ref-cl-social) {
		background: #1e293b !important;
		border: 1px solid rgba(226, 232, 240, 0.35) !important;
		color: #f8fafc !important;
		border-radius: 12px !important;
		font-weight: 700 !important;
		min-height: 44px !important;
	}

	.clerk-auth-mount :global(.cl-socialButtonsBlockButton span),
	.clerk-auth-mount :global(.cl-socialButtonsBlockButtonText),
	.clerk-auth-mount :global(.cl-socialButtonsProviderIcon__google + span),
	.clerk-auth-mount :global(.cl-socialButtonsBlockButtonArrow) {
		color: #f8fafc !important;
		opacity: 1 !important;
	}

	.clerk-auth-mount :global(.cl-socialButtonsBlockButton img),
	.clerk-auth-mount :global(.cl-socialButtonsProviderIcon) {
		opacity: 1 !important;
		filter: none !important;
	}

	.clerk-auth-mount :global(.cl-socialButtonsBlockButton:hover) {
		border-color: #5eead4 !important;
		background: #243447 !important;
		color: #ffffff !important;
	}

	.clerk-auth-mount :global(.cl-dividerText),
	.clerk-auth-mount :global(.ref-cl-divider-text) {
		color: #cbd5e1 !important;
		font-weight: 700 !important;
	}

	.clerk-auth-mount :global(.cl-footerActionLink),
	.clerk-auth-mount :global(.cl-formResendCodeLink),
	.clerk-auth-mount :global(.ref-cl-link) {
		color: #5eead4 !important;
		font-weight: 800 !important;
	}

	.clerk-auth-mount :global(.cl-dividerLine),
	.clerk-auth-mount :global(.ref-cl-divider) {
		background: rgba(148, 163, 184, 0.24) !important;
	}

	.clerk-auth-mount :global(.cl-internal-b3fm6y) {
		display: none;
	}

	.clerk-auth-status {
		margin: 20px 0 0;
		color: #94a3b8;
		text-align: center;
	}

	.local-auth-note {
		display: grid;
		gap: 12px;
		margin-top: 28px;
		border: 1px solid rgba(148, 163, 184, 0.22);
		border-radius: 16px;
		background: rgba(15, 23, 42, 0.72);
		padding: 18px;
		color: #cbd5e1;
		text-align: center;
	}

	.local-auth-note strong {
		color: #f8fafc;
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
		border-radius: 10px;
		background: linear-gradient(180deg, #5eead4, #2dd4bf);
		color: #042f2e;
		padding: 10px 14px;
		font-size: 14px;
		font-weight: 800;
		text-decoration: none;
	}
</style>
