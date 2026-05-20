<script lang="ts">
	let screenshotName = $state('');
	let screenshotPreview = $state('');
	let alipay = $state('');

	const citicApplyUrl = 'https://cs.creditcard.ecitic.com/citiccard/cardshopcloud/cardList-h5/index.html#/first-page?sid=SJMGMXS&uid=140GMW&acId=MGM0005';
	const citicBindUrl = 'https://e.creditcard.ecitic.com/citiccard/ebank-ocp/bsvc-cardservice/threeBindOfUser.html#/login';

	const newUserCards = [
		{
			name: '中信银行美国运通 Safari 卡',
			image: '/citic-safari-card.jpeg',
			benefit: '不要里程：36+1、龙腾、延误险，达标额外 500 元京东 E 卡。'
		},
		{
			name: '中信航司联名卡',
			image: '/citic-airline-card.png',
			benefit: '要里程：东航、南航、海航、川航、深航、厦航。'
		}
	];

	function handleScreenshot(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) {
			screenshotName = '';
			screenshotPreview = '';
			return;
		}

		screenshotName = file.name;
		if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
		screenshotPreview = URL.createObjectURL(file);
	}
</script>

<svelte:head>
	<title>中信信用卡申请步骤 — 贝利真心为你推荐</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="page">
	<header class="topbar">
		<a class="back-link" href="/">返回推荐列表</a>
	</header>

	<section class="hero" aria-label="中信信用卡申请">
		<div>
			<p class="eyebrow">中信银行信用卡</p>
			<h1>申请、绑定、登记奖励，一页做完。</h1>
			<p class="hero-copy">
				先选适合的卡，再按下面 3 步完成申请和返现登记。页面不公开展示，只从推荐卡入口进入。
			</p>
		</div>
		<div class="deadline-panel">
			<span>重要提醒</span>
			<strong>刷免活动持续到 6 月 30 日</strong>
			<p>核卡次月起连续 6 个月达标消费，可免对应年费。</p>
		</div>
	</section>

	<div class="content-grid">
		<aside class="summary" aria-label="卡片推荐">
			<section class="recommend-group">
				<div class="group-title">
					<span>新户推荐</span>
					<strong>两张卡适用新户权益</strong>
				</div>
				<div class="choice-list">
					{#each newUserCards as card}
						<article class="choice-card">
							{#if card.image}
								<img class="card-image" src={card.image} alt={card.name} />
							{/if}
							<h2>{card.name}</h2>
							<p>{card.benefit}</p>
						</article>
					{/each}
				</div>
				<div class="benefit-note">
					<p><strong>380 + 90 元</strong>立减金，Safari 达标再加 <strong>500 元京东 E 卡</strong>。</p>
					<p>可叠加 <strong>1200 / 2400 元返现</strong> 和 <strong>1599 购 2040 立减金</strong>。</p>
					<p>每月消费 <strong>6000 / 7000 / 8000 元</strong>，可免 <strong>480 / 980 / 2000 元</strong> 年费。</p>
				</div>
			</section>

			<section class="recommend-group old-user">
				<div class="group-title">
					<span>老户推荐</span>
					<strong>二卡加办</strong>
				</div>
				<article class="choice-card">
					<img class="card-image" src="/citic-yue-card.jpeg" alt="中信悦卡白金卡" />
					<h2>中信悦卡白金卡</h2>
					<p>年费 2000，8 倍积分、8 点龙腾、36 点 36+1 权益。</p>
				</article>
				<div class="benefit-note">
					<p>每月消费满 <strong>3000 元</strong>，其中 <strong>1400 元指定商户</strong>，拿 <strong>200 元</strong> 微信立减金。</p>
					<p>一年 <strong>2400 元</strong>，可以抵扣 <strong>2000 元</strong> 年费，等于免年费。</p>
					<p>1400 元指定商户可买京东 E 卡、盒马、天猫等卡。</p>
				</div>
			</section>
		</aside>

		<section class="workflow" aria-label="申请流程">
			<div class="section-label">
				<span>办理流程</span>
				<h2>按顺序完成 3 步</h2>
			</div>

			<article class="task-step">
				<div class="step-index">1</div>
				<div class="step-main">
					<p class="step-kicker">开始申请</p>
					<h3>进入中信信用卡申请页面</h3>
					<p>打开官方申请入口，选择卡片并按页面提示提交资料。</p>
				</div>
				<a class="primary-action" href={citicApplyUrl} target="_blank" rel="noreferrer">直接开始申请</a>
			</article>

			<article class="task-step upload-step">
				<div class="step-index">2</div>
				<div class="step-main">
					<p class="step-kicker">绑定任务</p>
					<h3>登录任务页，完成 4 个绑定任务</h3>
					<p>完成官方微信公众号、一对一客服、支付宝、微信支付绑定，然后上传带绿色打勾的截图。</p>

					<div class="upload-row">
						<label class="upload-box">
							<input type="file" accept="image/*" onchange={handleScreenshot} />
							{#if screenshotPreview}
								<img src={screenshotPreview} alt="已选择的绑定任务截图预览" />
							{:else}
								<span>上传打勾截图</span>
								<small>4 个任务都显示已完成</small>
							{/if}
						</label>

						<figure class="example-shot">
							<img src="/citic-bind-example.jpeg" alt="4 个绑定任务完成截图示例" />
							<figcaption>示例：右侧绿色打勾</figcaption>
						</figure>
					</div>

					{#if screenshotName}
						<p class="file-name">已选择：{screenshotName}</p>
					{/if}
				</div>
				<a class="secondary-action" href={citicBindUrl} target="_blank" rel="noreferrer">打开绑定任务页</a>
			</article>

			<article class="task-step">
				<div class="step-index">3</div>
				<div class="step-main">
					<p class="step-kicker">红包奖励</p>
					<h3>填写支付宝号领取红包奖励</h3>
					<div class="alipay-row">
						<label>
							<span>支付宝号</span>
							<input bind:value={alipay} placeholder="手机号 / 邮箱 / 支付宝账号" />
						</label>
					</div>
					<p class="alipay-preview">登记预览：<strong>{alipay || '等待填写支付宝号'}</strong></p>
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
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		margin-bottom: 16px;
	}

	.back-link,
	.primary-action,
	.secondary-action {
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
		color: #b91c1c;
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

	.deadline-panel {
		display: grid;
		align-content: center;
		gap: 10px;
		padding: 22px;
		border-radius: 10px;
		background: #111827;
		color: #fff;
	}

	.deadline-panel span {
		width: fit-content;
		padding: 6px 10px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.12);
		color: #fecaca;
		font-size: 12px;
		font-weight: 900;
	}

	.deadline-panel strong {
		font-size: 25px;
		line-height: 1.2;
	}

	.deadline-panel p {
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

	.summary {
		display: grid;
		gap: 14px;
	}

	.recommend-group,
	.task-step {
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #fff;
		box-shadow: 0 12px 36px rgba(15, 23, 42, 0.06);
	}

	.recommend-group {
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
		background: #fee2e2;
		color: #991b1b;
		font-size: 12px;
		font-weight: 900;
	}

	.group-title strong {
		color: #475569;
		font-size: 13px;
		text-align: right;
	}

	.choice-list {
		display: grid;
		gap: 10px;
	}

	.choice-card {
		padding: 14px;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		background: #f8fafc;
	}

	.card-image {
		display: block;
		width: 100%;
		aspect-ratio: 1.72 / 1;
		margin-bottom: 12px;
		border-radius: 8px;
		background: #111827;
		object-fit: cover;
		box-shadow: 0 10px 24px rgba(15, 23, 42, 0.16);
	}

	.choice-card h2 {
		margin: 0 0 8px;
		font-size: 17px;
		line-height: 1.35;
	}

	.choice-card p,
	.benefit-note p,
	.step-main > p,
	.file-name {
		margin: 0;
		color: #475569;
		font-size: 14px;
		line-height: 1.7;
	}

	.benefit-note {
		margin-top: 12px;
		padding-top: 12px;
		border-top: 1px solid #eef2f7;
	}

	.benefit-note p + p {
		margin-top: 7px;
	}

	.benefit-note strong {
		color: #991b1b;
		font-weight: 900;
	}

	.workflow {
		display: grid;
		gap: 16px;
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
		align-items: start;
		padding: 24px;
	}

	.task-step:first-of-type,
	.upload-step {
		align-items: center;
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

	.primary-action,
	.secondary-action {
		min-height: 52px;
		width: 180px;
		padding: 0 20px;
		background: #111827;
		color: #fff;
		font-size: 16px;
		font-weight: 800;
		white-space: nowrap;
	}

	.primary-action:hover,
	.secondary-action:hover {
		background: #0f172a;
	}

	.secondary-action {
		align-self: start;
	}

	.upload-row {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(220px, 0.8fr);
		gap: 16px;
		align-items: start;
		margin-top: 18px;
	}

	.upload-box {
		display: grid;
		place-items: center;
		min-height: 260px;
		border: 1px dashed #aab8ca;
		border-radius: 8px;
		background: #f8fafc;
		cursor: pointer;
		overflow: hidden;
	}

	.upload-box input {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		opacity: 0;
	}

	.upload-box span {
		color: #111827;
		font-size: 18px;
		font-weight: 900;
	}

	.upload-box small {
		margin-top: 8px;
		color: #64748b;
		font-size: 13px;
	}

	.upload-box img {
		width: 100%;
		height: 100%;
		max-height: 320px;
		object-fit: contain;
		background: #fff;
	}

	.example-shot {
		margin: 0;
		padding: 10px;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		background: #fff;
	}

	.example-shot img {
		display: block;
		width: 100%;
		max-height: 360px;
		object-fit: cover;
		object-position: top;
		border-radius: 6px;
	}

	.example-shot figcaption {
		margin-top: 8px;
		color: #64748b;
		font-size: 12px;
		line-height: 1.45;
		text-align: center;
	}

	.file-name {
		margin-top: 10px;
	}

	.alipay-row {
		max-width: 520px;
		margin-top: 14px;
	}

	.alipay-row label {
		display: grid;
		gap: 10px;
		padding: 16px;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		background: #f8fafc;
	}

	.alipay-row span {
		color: #64748b;
		font-size: 13px;
		font-weight: 900;
	}

	.alipay-row input {
		width: 100%;
		box-sizing: border-box;
		border: 1px solid #cbd5e1;
		border-radius: 8px;
		padding: 13px 14px;
		background: #fff;
		color: #111827;
		font-size: 16px;
	}

	.alipay-preview {
		margin: 10px 0 0;
		color: #64748b;
		font-size: 14px;
		line-height: 1.7;
	}

	.alipay-preview strong {
		color: #111827;
		font-size: 14px;
		word-break: break-all;
	}

	@media (max-width: 920px) {
		.hero,
		.content-grid {
			grid-template-columns: 1fr;
		}

		.task-step,
		.upload-step {
			grid-template-columns: 42px minmax(0, 1fr);
		}

		.primary-action {
			grid-column: 2;
			width: fit-content;
			margin-top: 4px;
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

		.deadline-panel strong {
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
		.upload-step {
			grid-template-columns: 1fr;
			padding: 18px;
		}

		.step-index {
			width: 38px;
			height: 38px;
		}

		.primary-action,
		.secondary-action {
			grid-column: 1 / -1;
			width: 100%;
		}

		.upload-row,
		.alipay-row {
			grid-template-columns: 1fr;
		}

		.example-shot {
			max-width: 220px;
		}
	}
</style>
