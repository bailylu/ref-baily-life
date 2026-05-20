<script lang="ts">
	const referralUrl = 'https://n26.com/r/kaiyuew73658c';

	const toc = [
		'N26 适合谁',
		'开户前准备',
		'申请流程',
		'账户类型选择'
	];

	const steps = [
		{
			title: '打开 N26 推荐链接',
			text: '先从推荐链接进入官网，注册国家选择法国。法国入口会影响账户功能、费率和后续验证方式，按真实情况填写。'
		},
		{
			title: '确认邀请奖励',
			text: '如果没有通过邀请链接进入，在资料页点击 Redeem a code / Add a promo code，手动输入 code：kaiyuew73658c。注册方式会影响 €100 股票奖励是否有效。'
		},
		{
			title: '填写个人资料',
			text: '姓名、生日、出生地、国籍、法定性别等信息要和护照或身份证件一致。职业、资金来源、主要用途和税务问题也按实际情况填写。'
		},
		{
			title: '验证邮箱并登录',
			text: '提交资料后打开 N26 发来的邮件，点击确认链接，再回到网页或 App 继续选择账户类型。'
		},
		{
			title: '选择账户类型',
			text: '普通使用优先看 Standard。需要实体卡、更多 Spaces 或旅行权益时，再比较 Smart、You、Metal 的月费和权益。'
		},
		{
			title: '绑定手机和 App',
			text: '下载 N26 App，绑定一个长期可用的手机号。以后换设备、确认交易、重置安全设置，都可能需要这个手机号和绑定设备。'
		},
		{
			title: '完成身份验证',
			text: '按 App 提示准备证件、摄像头和稳定网络。验证语言通常支持英语、德语、西语、意大利语或法语，流程可能随国家和证件变化。'
		},
		{
			title: '设置 PIN 并激活账户',
			text: '设置 4 位 PIN 后进入账户总览。首次入金、卡片激活和虚拟卡使用，以页面当时提示为准。'
		}
	];

	const requirements = [
		['年满 18 岁', '申请人需要满足 N26 当前开户年龄要求。'],
		['注册国家选法国', '目前按法国入口整理，注册国家和后续资料保持一致。'],
		['兼容智能手机', '准备可以安装和使用 N26 App 的手机。'],
		['有效护照', '目前按护照开户准备，信息清晰且仍在有效期内。'],
		['海外手机号', '用于接收验证码，大陆手机号接码成功率较低，建议使用海外手机号。'],
		['国际邮箱', '建议 Gmail、Outlook 等，不要用 QQ 邮箱，避免收不到邮件。'],
		['欧盟居住地址', '通常不需要地址证明，可以准备可收件的法国地址。'],
		['网络环境', '注册和验证时尽量与法国一致，减少风控打断。'],
		['邀请奖励', '优先通过专属链接注册；没有走链接时，在 Add a promo code 里输入 code：kaiyuew73658c。'],
		['资料一致', '姓名、生日、地址、税务和证件信息尽量保持一致。']
	];
</script>

<svelte:head>
	<title>N26 欧洲开户教程 - 贝利真心为你推荐</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="guide-page">
	<a class="back-link" href="/">返回推荐列表</a>

	<article class="article">
		<header class="article-head">
			<div class="brand-mark">N26</div>
			<div>
				<span class="tag">欧洲数字银行</span>
				<h1>N26 欧洲开户与 MasterCard 使用指南</h1>
				<p class="meta">适合需要欧元 IBAN、欧洲数字银行账户和线上 Mastercard 的用户。</p>
			</div>
		</header>

		<section class="hero-panel">
			<div>
				<p class="panel-kicker">开始申请</p>
				<h2>先确认条件，再按顺序开户。</h2>
				<p>
					N26 的页面和验证规则会更新，这里按当前常见流程整理：注册、填资料、选账户、绑手机、身份验证、设置 PIN。
					涉及身份、税务、地址和资金来源的信息都按真实情况填写。
				</p>
			</div>
			<a class="primary-action" href={referralUrl} target="_blank" rel="noreferrer">打开 N26 推荐链接</a>
		</section>

		<section class="update-callout" aria-label="N26 法国开户提醒">
			<div class="quote-mark" aria-hidden="true">“</div>
			<div>
				<h2>目前可选择法国地区开户</h2>
				<p>根据群友反馈，目前 N26 可以选择法国地区开户，无需视频认证以及地址证明。需要的小伙伴抓紧冲。</p>
				<span>更新于：2026 年 5 月 16 日</span>
			</div>
		</section>

		<nav class="toc" aria-label="文章目录">
			<div class="toc-title">
				<strong>文章目录</strong>
				<span>隐藏</span>
			</div>
			<ol>
				{#each toc as item, index}
					<li><span>{index + 1}</span>{item}</li>
				{/each}
			</ol>
		</nav>

		<section class="copy-section">
			<h2>N26 适合谁</h2>
			<p>
				N26 是欧洲数字银行，核心价值是线上开户、欧元账户、App 管理和 Mastercard 卡片。它适合需要欧洲收付款、
				线上消费、旅行备用卡，或者想要一个更轻量欧洲银行账户的人。
			</p>
			<p>
				如果你只是偶尔用一下，通常先看免费或低成本方案；如果你需要实体卡、更多账户空间、旅行保险或更高阶权益，
				再比较付费套餐是否值得。
			</p>
		</section>

		<section class="copy-section">
			<h2>开户前准备</h2>
			<p>
				官方要求会随地区变化，申请前先确认自己是否符合基础条件。目前这里按法国入口整理，把下面这些要求项准备好再开始。
			</p>
			<div class="requirement-grid">
				{#each requirements as item, index}
					<article class="requirement-card">
						<div class="requirement-index">{String(index + 1).padStart(2, '0')}</div>
						<div>
							<strong>{item[0]}</strong>
							<span>{item[1]}</span>
						</div>
					</article>
				{/each}
			</div>
			<p>
				如果你计划申请实体卡，地址要确保能收件。账单地址、证件信息和税务信息都可能影响后续风控或资料补充，
				不要为了省事随意填写。
			</p>
		</section>

		<section class="copy-section">
			<h2>申请流程</h2>
			<div class="step-list">
				{#each steps as step, index}
					<article class="step-card">
						<div class="step-index">{index + 1}</div>
						<div>
							<h3>{step.title}</h3>
							<p>{step.text}</p>
							{#if index === 0}
								<a class="step-action" href={referralUrl} target="_blank" rel="noreferrer">打开开卡链接</a>
							{/if}
						</div>
					</article>
				{/each}
			</div>
		</section>

		<section class="copy-section">
			<h2>账户类型选择</h2>
			<p>
				申请过程中可能会让你选择 Personal 或 Business，以及 Standard、Smart、You、Metal 等套餐。
				多数人先从 Standard 看起就够了，不要因为页面推荐就直接选高月费套餐。
			</p>
			<p>
				付费套餐主要看实体卡、Spaces、保险、客服和卡片材质等权益。真正决定是否值得的不是权益列表有多长，
				而是你每个月能不能稳定用到这些权益。
			</p>
		</section>

	</article>
</main>

<style>
	:global(body) {
		margin: 0;
		background: #f4f7fb;
		color: #111827;
		font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
	}

	.guide-page {
		width: min(980px, calc(100% - 32px));
		margin: 0 auto;
		padding: 24px 0 72px;
	}

	.back-link,
	.primary-action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		text-decoration: none;
		font-weight: 850;
	}

	.back-link {
		min-height: 38px;
		border: 1px solid #d6deeb;
		background: #fff;
		color: #475569;
		padding: 0 12px;
		font-size: 14px;
	}

	.article {
		margin-top: 18px;
		border: 1px solid #d6deeb;
		border-radius: 12px;
		background: #fff;
		padding: clamp(20px, 4vw, 34px);
		box-shadow: 0 18px 58px rgba(15, 23, 42, 0.08);
	}

	.article-head {
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		gap: 18px;
		align-items: center;
		border-bottom: 1px solid #e2e8f0;
		padding-bottom: 22px;
	}

	.brand-mark {
		display: grid;
		place-items: center;
		width: 76px;
		aspect-ratio: 1;
		border-radius: 12px;
		background: #39a88e;
		color: #fff;
		font-size: 23px;
		font-weight: 900;
		letter-spacing: 0;
	}

	.tag {
		display: inline-flex;
		border-radius: 4px;
		background: #0f766e;
		color: #fff;
		padding: 5px 8px;
		font-size: 13px;
		font-weight: 900;
	}

	.article h1 {
		margin: 10px 0 0;
		font-size: clamp(30px, 4.6vw, 46px);
		line-height: 1.15;
		letter-spacing: 0;
	}

	.meta {
		margin: 14px 0 0;
		color: #64748b;
		font-size: 16px;
		line-height: 1.7;
	}

	.hero-panel,
	.update-callout,
	.copy-section,
	.toc {
		margin-top: 24px;
	}

	.hero-panel {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 24px;
		align-items: center;
		border: 1px solid #b8ddd5;
		border-radius: 12px;
		background: linear-gradient(135deg, #ecfdf5, #fff);
		padding: 22px;
	}

	.panel-kicker {
		margin: 0 0 8px;
		color: #0f766e;
		font-size: 13px;
		font-weight: 900;
	}

	.hero-panel h2 {
		margin: 0;
		font-size: 28px;
		line-height: 1.2;
	}

	.hero-panel p,
	.copy-section p {
		color: #334155;
		font-size: 16px;
		line-height: 1.85;
	}

	.primary-action {
		min-height: 52px;
		padding: 0 22px;
		background: #111827;
		color: #fff;
		box-shadow: 0 16px 34px rgba(15, 23, 42, 0.18);
		white-space: nowrap;
	}

	.update-callout {
		display: grid;
		grid-template-columns: 54px minmax(0, 1fr);
		gap: 18px;
		align-items: start;
		border: 1px solid #fed7aa;
		border-left: 5px solid #c2410c;
		border-radius: 12px;
		background: #fff7ed;
		padding: 22px;
	}

	.quote-mark {
		color: #c2410c;
		font-size: 72px;
		font-weight: 900;
		line-height: 0.9;
		opacity: 0.35;
	}

	.update-callout h2 {
		margin: 0;
		font-size: clamp(22px, 3vw, 30px);
		line-height: 1.25;
	}

	.update-callout p {
		margin: 12px 0 0;
		color: #334155;
		font-size: 16px;
		line-height: 1.85;
	}

	.update-callout span {
		display: inline-flex;
		margin-top: 16px;
		color: #7c2d12;
		font-size: 14px;
		font-weight: 850;
	}

	.toc {
		width: min(320px, 100%);
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #fff;
		padding: 14px 18px;
	}

	.toc-title {
		display: flex;
		justify-content: space-between;
		color: #111827;
		font-size: 15px;
	}

	.toc-title span {
		color: #64748b;
		font-size: 13px;
	}

	.toc ol {
		display: grid;
		gap: 10px;
		margin: 16px 0 0;
		padding: 0;
		list-style: none;
		color: #334155;
	}

	.toc li {
		display: grid;
		grid-template-columns: 22px minmax(0, 1fr);
		gap: 10px;
		line-height: 1.45;
	}

	.toc li span {
		color: #64748b;
	}

	.copy-section {
		border-top: 1px solid #e2e8f0;
		padding-top: 24px;
	}

	.copy-section h2 {
		margin: 0 0 14px;
		border-left: 3px solid #0f766e;
		padding-left: 12px;
		font-size: 27px;
		line-height: 1.25;
	}

	.copy-section h3 {
		margin: 0 0 8px;
		font-size: 19px;
	}

	.copy-section p {
		margin: 12px 0 0;
	}

	.requirement-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
		margin-top: 18px;
	}

	.requirement-card {
		display: grid;
		grid-template-columns: 42px minmax(0, 1fr);
		gap: 14px;
		align-items: start;
		min-height: 118px;
		border: 1px solid #cfe0dc;
		border-radius: 10px;
		background: linear-gradient(135deg, #ffffff, #f6fbfa);
		padding: 16px;
		color: #334155;
		font-size: 15px;
		line-height: 1.7;
	}

	.requirement-index {
		display: grid;
		place-items: center;
		width: 42px;
		aspect-ratio: 1;
		border-radius: 10px;
		background: #e6f4f0;
		color: #0f766e;
		font-size: 13px;
		font-weight: 900;
	}

	.requirement-card div:last-child {
		display: grid;
		gap: 6px;
	}

	.requirement-card strong {
		color: #0f172a;
		font-size: 16px;
		font-weight: 900;
	}

	.requirement-card span {
		min-width: 0;
		color: #475569;
	}

	.step-list {
		display: grid;
		gap: 12px;
	}

	.step-card {
		display: grid;
		grid-template-columns: 42px minmax(0, 1fr);
		gap: 14px;
		border: 1px solid #d6deeb;
		border-radius: 10px;
		background: #f8fafc;
		padding: 16px;
	}

	.step-index {
		display: grid;
		place-items: center;
		width: 42px;
		aspect-ratio: 1;
		border-radius: 50%;
		background: #111827;
		color: #fff;
		font-size: 18px;
		font-weight: 900;
	}

	.step-card p {
		margin: 0;
	}

	.step-action {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 42px;
		margin-top: 14px;
		border-radius: 8px;
		background: #111827;
		color: #fff;
		padding: 0 16px;
		text-decoration: none;
		font-size: 14px;
		font-weight: 850;
	}

	@media (max-width: 760px) {
		.guide-page {
			width: min(100% - 20px, 980px);
			padding-top: 14px;
		}

		.article {
			padding: 18px;
		}

		.article-head,
		.hero-panel,
		.hero-panel {
			grid-template-columns: 1fr;
		}

		.brand-mark {
			width: 58px;
			border-radius: 10px;
			font-size: 18px;
		}

		.article h1 {
			font-size: 32px;
		}

		.hero-panel h2,
		.copy-section h2 {
			font-size: 24px;
		}

		.primary-action {
			width: 100%;
		}

		.requirement-grid {
			grid-template-columns: 1fr;
		}

		.step-card {
			grid-template-columns: 36px minmax(0, 1fr);
			padding: 14px;
		}

		.step-index {
			width: 36px;
			font-size: 16px;
		}
	}
</style>
