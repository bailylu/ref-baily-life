<script lang="ts">
	import { onDestroy } from 'svelte';

	type User = { email: string; display_name: string };
	let { user, onDone }: { user: User | null; onDone: () => void } = $props();

	let method = $state<'email' | 'wechat' | null>(null);
	let email = $state('');
	let code = $state('');
	let busy = $state(false);
	let cooldown = $state(0);
	let message = $state('');
	let failed = $state(false);
	let qrImage = $state('');
	let wechatLink = $state('');
	let scanned = $state(false);

	let cooldownTimer: ReturnType<typeof setInterval> | undefined;
	let pollTimer: ReturnType<typeof setTimeout> | undefined;
	// 每次重新开始都加一，让还在路上的旧请求回来后作废
	let attempt = 0;

	// 微信登录、还没有邮箱的用户可以补绑
	const linking = $derived(Boolean(user && !user.email));

	function show(text: string, isError = false) {
		message = text;
		failed = isError;
	}

	async function call(action: string, body: Record<string, unknown> = {}) {
		const response = await fetch(`/api/login/${action}`, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(body)
		});
		const data = await response.json().catch(() => ({}));
		if (!response.ok) throw new Error(data.error ?? '网络出了点问题，请稍后再试。');
		return data;
	}

	async function run(task: () => Promise<void>) {
		if (busy) return;
		busy = true;
		show('');
		try {
			await task();
		} catch (error) {
			show(error instanceof Error ? error.message : '出错了，请重试。', true);
		} finally {
			busy = false;
		}
	}

	function stopWechat() {
		attempt += 1;
		clearTimeout(pollTimer);
		qrImage = '';
		wechatLink = '';
		scanned = false;
	}

	function chooseEmail() {
		stopWechat();
		show('');
		method = 'email';
	}

	const sendCode = () =>
		run(async () => {
			await call('email-send', { email });
			show('验证码已发送，发件人是「下一站」，10 分钟内有效。');
			cooldown = 60;
			clearInterval(cooldownTimer);
			cooldownTimer = setInterval(() => {
				cooldown -= 1;
				if (cooldown <= 0) clearInterval(cooldownTimer);
			}, 1000);
		});

	const verifyCode = (event: SubmitEvent) => {
		event.preventDefault();
		return run(async () => {
			await call('email-verify', { email, code: code.trim(), link: linking });
			onDone();
		});
	};

	const startWechat = (launch: boolean) =>
		run(async () => {
			stopWechat();
			method = 'wechat';
			const current = attempt;
			const data = await call('wechat-start', { launch });
			if (current !== attempt) return;
			if (launch) {
				wechatLink = data.openlink;
				window.location.href = data.openlink;
			} else {
				qrImage = data.img;
			}
			poll(data.ticket, current);
		});

	function poll(ticket: string, current: number) {
		pollTimer = setTimeout(async () => {
			let status = '';
			try {
				({ status } = await call('wechat-status', { ticket }));
			} catch (error) {
				if (current === attempt) show(error instanceof Error ? error.message : '', true);
			}
			if (current !== attempt) return;
			if (status === 'ok') {
				stopWechat();
				onDone();
				return;
			}
			if (status === 'expired') {
				stopWechat();
				show('已过期，请再点一次「微信」。', true);
				return;
			}
			if (status) show('');
			scanned = status === 'scanned';
			poll(ticket, current);
		}, 2000);
	}

	const isMobile = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
	// 微信自带的浏览器会拦住跳转，在里面直接显示小程序码
	const chooseWechat = () => startWechat(isMobile() && !/MicroMessenger/i.test(navigator.userAgent));

	const logout = () =>
		run(async () => {
			await call('logout');
			onDone();
		});

	onDestroy(() => {
		stopWechat();
		clearInterval(cooldownTimer);
	});
</script>

{#snippet emailForm(label: string)}
	<form class="email-form" onsubmit={verifyCode}>
		<input bind:value={email} type="email" placeholder="邮箱" aria-label="邮箱" autocomplete="email" required />
		<div class="code-row">
			<input
				bind:value={code}
				inputmode="numeric"
				maxlength="6"
				placeholder="6 位验证码"
				aria-label="验证码"
				autocomplete="one-time-code"
				required
			/>
			<button type="button" class="outline" onclick={sendCode} disabled={busy || cooldown > 0 || !email.trim()}>
				{cooldown > 0 ? `${cooldown} 秒` : '发验证码'}
			</button>
		</div>
		<button class="solid" disabled={busy}>{label}</button>
	</form>
{/snippet}

<div class="auth">
	{#if user}
		<h2>我的账号</h2>
		<p class="hint">{user.email || user.display_name || '微信用户'}</p>
		{#if linking}
			<p class="hint">以前用邮箱注册过？在这里验证同一个邮箱，就能找回原来的账号。</p>
			{@render emailForm('绑定邮箱')}
		{/if}
		<button type="button" class="outline wide" onclick={logout} disabled={busy}>退出登录</button>
	{:else}
		<h2>登录 / 注册</h2>
		<p class="hint">和「下一站」共用一个账号。老用户用原来的邮箱登录，会自动接回原账号。</p>
		<div class="tiles">
			<button type="button" aria-pressed={method === 'email'} onclick={chooseEmail}>
				<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m4 7.5 8 6 8-6" /></svg>
				邮箱
			</button>
			<button type="button" aria-pressed={method === 'wechat'} onclick={chooseWechat} disabled={busy}>
				<svg viewBox="0 0 24 24" aria-hidden="true" fill="#07c160"><path d="M9.2 4C5.2 4 2 6.7 2 10c0 1.9 1 3.6 2.7 4.7l-.7 2.1 2.5-1.3c.8.2 1.7.4 2.7.4 4 0 7.2-2.6 7.2-5.9S13.2 4 9.2 4Z" /><path d="M22 14.6c0-2.7-2.7-4.8-6-4.8s-6 2.1-6 4.8 2.7 4.8 6 4.8c.7 0 1.4-.1 2-.3l1.9 1-.5-1.6c1.6-.9 2.6-2.3 2.6-3.9Z" stroke="#111827" stroke-width=".8" /></svg>
				微信
			</button>
		</div>
		{#if method === 'email'}
			{@render emailForm('登录')}
		{:else if method === 'wechat'}
			<div class="wechat">
				{#if qrImage}<img src={qrImage} alt="微信登录小程序码" width="200" height="200" />{/if}
				{#if qrImage || wechatLink}
					<p class="hint" aria-live="polite">
						{scanned
							? '已扫码，请在微信里点「确认」。'
							: qrImage
								? isMobile()
									? '长按识别小程序码；不行就保存图片，在微信「扫一扫」里从相册选，再点「确认」。'
									: '用微信扫一扫，在「下一站」小程序里点「确认」。'
								: '正在打开微信，请在「下一站」小程序里点「确认」，再回到这里。'}
					</p>
				{/if}
				{#if wechatLink}
					<a class="outline wide" href={wechatLink}>没反应？再打开一次微信</a>
					<button type="button" class="outline wide" onclick={() => startWechat(false)} disabled={busy}>
						改为显示二维码
					</button>
				{/if}
			</div>
		{/if}
	{/if}
	<p class="message" class:failed role="status">{message}</p>
</div>

<style>
	.auth {
		padding: 12px 10px 4px;
	}

	h2 {
		margin: 0;
		color: #f8fafc;
		font-size: 22px;
	}

	.hint {
		margin: 8px 0 0;
		color: #cbd5e1;
		font-size: 14px;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}

	.tiles {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 10px;
		margin-top: 18px;
	}

	.tiles button {
		display: grid;
		justify-items: center;
		gap: 8px;
		border: 1px solid rgba(148, 163, 184, 0.3);
		border-radius: 14px;
		background: #1e293b;
		color: #f8fafc;
		padding: 16px;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.tiles button[aria-pressed='true'] {
		border-color: #5eead4;
	}

	.tiles svg {
		width: 32px;
		height: 32px;
	}

	.email-form {
		display: grid;
		gap: 10px;
		margin-top: 16px;
	}

	.code-row {
		display: flex;
		gap: 10px;
	}

	input {
		width: 100%;
		min-width: 0;
		height: 46px;
		border: 1px solid rgba(148, 163, 184, 0.3);
		border-radius: 12px;
		background: #0f172a;
		color: #f8fafc;
		padding: 0 14px;
		font: inherit;
		font-size: 16px;
	}

	input:focus-visible,
	button:focus-visible,
	a:focus-visible {
		outline: 2px solid #5eead4;
		outline-offset: 2px;
	}

	.solid,
	.outline {
		flex: none;
		min-height: 46px;
		border-radius: 12px;
		padding: 0 16px;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
	}

	.solid {
		border: 0;
		background: #2dd4bf;
		color: #042f2e;
	}

	.outline {
		border: 1px solid rgba(148, 163, 184, 0.4);
		background: transparent;
		color: #e2e8f0;
	}

	.wide {
		display: flex;
		width: 100%;
		align-items: center;
		justify-content: center;
		margin-top: 12px;
	}

	button:disabled {
		cursor: default;
		opacity: 0.5;
	}

	.wechat {
		margin-top: 16px;
		text-align: center;
	}

	.wechat img {
		border-radius: 14px;
		background: #ffffff;
	}

	.message {
		min-height: 1.5em;
		margin: 12px 0 0;
		color: #5eead4;
		font-size: 14px;
		text-align: center;
	}

	.message.failed {
		color: #fca5a5;
	}
</style>
