<script lang="ts">
	const cibFormUrl = 'https://docs.qq.com/form/page/DSk12UUZUaVZ6bnJQ';
	const wechatQr = '/wechat-qrcode.jpg';
</script>

<svelte:head>
	<title>兴业银行团办申请 — 贝利真心为你推荐</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="page">
	<header class="topbar">
		<a class="back-link" href="/">返回推荐列表</a>
	</header>

	<section class="hero" aria-label="兴业银行团办申请">
		<div>
			<p class="eyebrow">兴业银行团办+我</p>
			<h1>填表、确认、等联系。</h1>
			<p class="hero-copy">
				这是兴业银行信用卡团办入口。先提交团办表单，再扫码添加微信方便核对和后续对接。
			</p>
		</div>
		<div class="notice-panel">
			<span>办理提醒</span>
			<strong>提交后添加微信确认</strong>
			<p>表单提交成功后，扫码添加微信，方便后续核对。</p>
		</div>
	</section>

	<div class="content-grid">
		<aside class="summary" aria-label="团办说明">
			<section class="info-card">
				<div class="group-title">
					<span>适合谁</span>
					<strong>兴业信用卡团办</strong>
				</div>
				<ul class="brief-list">
					<li>想走团办渠道申请兴业信用卡</li>
					<li>已经准备好手机号、身份证、工作等基础信息</li>
					<li>需要后续通过微信确认办理进度</li>
				</ul>
			</section>

			<section class="info-card">
				<div class="group-title">
					<span>注意事项</span>
					<strong>先提交表单</strong>
				</div>
				<p class="note">
					表单内容按真实信息填写。提交后扫码添加微信，后续我按微信联系你确认。
				</p>
			</section>
		</aside>

		<section class="workflow" aria-label="办理流程">
			<div class="section-label">
				<span>办理流程</span>
				<h2>按顺序完成 2 步</h2>
			</div>

			<article class="task-step">
				<div class="step-index">1</div>
				<div class="step-main">
					<p class="step-kicker">填写表单</p>
					<h3>打开兴业团办信息表</h3>
					<p>进入腾讯文档表单，按页面提示填写资料并提交。</p>
				</div>
				<a class="primary-action" href={cibFormUrl} target="_blank" rel="noreferrer">打开团办表单</a>
			</article>

			<article class="task-step">
				<div class="step-index">2</div>
				<div class="step-main">
					<p class="step-kicker">微信确认</p>
					<h3>添加微信二维码</h3>
					<p>表单提交完成后，扫码添加微信并备注“兴业团办”，方便后续确认进度。</p>
					<div class="qr-panel">
						<img src={wechatQr} alt="微信二维码" loading="lazy" />
						<div>
							<strong>扫码添加微信</strong>
							<span>建议先保存页面或截图，再用微信扫一扫识别二维码。</span>
						</div>
					</div>
				</div>
			</article>
		</section>
	</div>
</main>

<style>
	:global(body) {
		margin: 0;
		background: #f4f7fb;
		color: #111827;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
	}

	.page {
		width: min(1180px, calc(100% - 32px));
		margin: 0 auto;
		padding: 24px 0 72px;
	}

	.topbar {
		display: flex;
		margin-bottom: 16px;
	}

	.back-link,
	.primary-action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		text-decoration: none;
		font-weight: 800;
	}

	.back-link {
		min-height: 38px;
		padding: 0 12px;
		border: 1px solid #d6deeb;
		background: #fff;
		color: #475569;
		font-size: 14px;
	}

	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 320px;
		gap: 24px;
		align-items: stretch;
		padding: 34px;
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #fff;
		box-shadow: 0 16px 48px rgba(15, 23, 42, 0.08);
	}

	.eyebrow,
	.section-label span,
	.step-kicker {
		margin: 0 0 10px;
		color: #0f766e;
		font-size: 13px;
		font-weight: 900;
		letter-spacing: 0;
	}

	.hero h1 {
		max-width: 720px;
		margin: 0;
		font-size: clamp(34px, 5vw, 64px);
		line-height: 1.02;
		letter-spacing: 0;
	}

	.hero-copy {
		max-width: 680px;
		margin: 20px 0 0;
		color: #475569;
		font-size: 17px;
		line-height: 1.75;
	}

	.notice-panel {
		display: grid;
		align-content: center;
		gap: 10px;
		padding: 22px;
		border-radius: 10px;
		background: #111827;
		color: #fff;
	}

	.notice-panel span {
		width: fit-content;
		padding: 6px 10px;
		border-radius: 999px;
		background: rgba(255,255,255,0.12);
		color: #99f6e4;
		font-size: 12px;
		font-weight: 900;
	}

	.notice-panel strong {
		font-size: 25px;
		line-height: 1.2;
	}

	.notice-panel p {
		margin: 0;
		color: #cbd5e1;
		font-size: 14px;
		line-height: 1.7;
	}

	.content-grid {
		display: grid;
		grid-template-columns: 390px minmax(0, 1fr);
		gap: 18px;
		align-items: start;
		margin-top: 18px;
	}

	.summary,
	.workflow {
		display: grid;
		gap: 14px;
	}

	.info-card,
	.task-step {
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #fff;
		box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06);
	}

	.info-card {
		padding: 18px;
	}

	.group-title {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 12px;
	}

	.group-title span {
		flex: 0 0 auto;
		padding: 6px 10px;
		border-radius: 999px;
		background: #ccfbf1;
		color: #115e59;
		font-size: 12px;
		font-weight: 900;
	}

	.group-title strong {
		color: #475569;
		font-size: 13px;
		text-align: right;
	}

	.brief-list {
		display: grid;
		gap: 8px;
		margin: 0;
		padding-left: 18px;
		color: #475569;
		font-size: 14px;
		line-height: 1.7;
	}

	.note,
	.step-main > p {
		margin: 0;
		color: #475569;
		font-size: 14px;
		line-height: 1.7;
	}

	.section-label {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 16px;
		margin: 2px 0 0;
	}

	.section-label h2 {
		margin: 0;
		font-size: 24px;
	}

	.task-step {
		display: grid;
		grid-template-columns: 46px minmax(0, 1fr) 180px;
		gap: 16px;
		align-items: center;
		padding: 24px;
	}

	.task-step:not(:first-of-type) {
		grid-template-columns: 46px minmax(0, 1fr);
		align-items: start;
	}

	.step-index {
		width: 42px;
		height: 42px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: #111827;
		color: #fff;
		font-size: 18px;
		font-weight: 900;
	}

	.step-main h3 {
		margin: 0 0 8px;
		font-size: 24px;
		line-height: 1.25;
	}

	.primary-action {
		min-height: 52px;
		width: 180px;
		padding: 0 20px;
		background: #111827;
		color: #fff;
		font-size: 16px;
		white-space: nowrap;
	}

	.primary-action:hover {
		background: #0f172a;
	}

	.qr-panel {
		display: grid;
		grid-template-columns: 190px minmax(0, 1fr);
		align-items: center;
		gap: 18px;
		max-width: 620px;
		margin-top: 16px;
		padding: 18px;
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #f8fafc;
	}

	.qr-panel img {
		width: 190px;
		aspect-ratio: 1;
		object-fit: contain;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		background: #fff;
	}

	.qr-panel strong,
	.qr-panel span {
		display: block;
	}

	.qr-panel strong {
		margin-bottom: 8px;
		color: #111827;
		font-size: 20px;
		font-weight: 900;
	}

	.qr-panel span {
		color: #475569;
		font-size: 15px;
		line-height: 1.7;
	}

	@media (max-width: 920px) {
		.hero,
		.content-grid {
			grid-template-columns: 1fr;
		}

		.task-step,
		.task-step:not(:first-of-type) {
			grid-template-columns: 42px minmax(0, 1fr);
		}

		.primary-action {
			grid-column: 2;
			width: fit-content;
		}
	}

	@media (max-width: 560px) {
		.page {
			width: min(100% - 20px, 440px);
			padding-top: 14px;
			padding-bottom: 48px;
		}

		.hero {
			padding: 22px;
		}

		.hero h1 {
			font-size: 34px;
		}

		.notice-panel strong {
			font-size: 21px;
		}

		.group-title,
		.section-label {
			align-items: flex-start;
			flex-direction: column;
		}

		.group-title strong {
			text-align: left;
		}

		.task-step,
		.task-step:not(:first-of-type) {
			grid-template-columns: 1fr;
			padding: 18px;
		}

		.step-index {
			width: 38px;
			height: 38px;
		}

		.primary-action {
			grid-column: 1 / -1;
			width: 100%;
		}

		.qr-panel {
			grid-template-columns: 1fr;
			justify-items: center;
			text-align: center;
		}

		.qr-panel img {
			width: min(100%, 240px);
		}
	}
</style>
