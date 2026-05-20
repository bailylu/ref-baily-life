<script lang="ts">
	const referralUrl = 'https://www.rakuten.com/r/BAILY98?eeid=28187';

	const toc = [
		'Rakuten（eBates）介绍',
		'注册与注册奖励',
		'返现网功能介绍',
		'获取返现时间',
		'提现',
		'追踪与申诉功能',
		'总结'
	];

</script>

<svelte:head>
	<title>Rakuten 返利教程 - 贝利真心为你推荐</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="guide-page">
	<a class="back-link" href="/">返回推荐列表</a>

	<article class="article">
		<header class="article-head">
			<span class="tag">高收益返利</span>
			<h1>返现网站 Rakuten（原 Ebates）使用指南</h1>
			<p class="meta">按当前页面重新整理，截图位置后续可替换为你自己的新版截图。</p>
		</header>

		<section class="notice">
			<p>
				现在注册 Rakuten 账户，并通过 Rakuten 到其他商家完成有效消费，可以获得最高 <strong>$50</strong> 返现。
				这是非常值得顺手做的新户奖励；有网购、开户、酒店、机票需求时，先走一次返利入口。
			</p>
			<ul>
				<li><a href={referralUrl} target="_blank" rel="noreferrer">Rakuten 注册链接</a>：注册后按页面要求完成有效消费。</li>
			</ul>
		</section>

		<img class="rakuten-reward-banner" src="/rakuten-give-50-get-50.png" alt="Rakuten Give $50 Get $50 活动横幅" />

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
			<h2>Rakuten（eBates）介绍</h2>
			<p>
				Rakuten 原来叫 eBates，最基本的功能就是返现。每次购物前，先在 Rakuten 搜索你要去的商家，
				再从 Rakuten 点进商家网站完成购买，就能从符合条件的消费里拿到一定比例返现。
			</p>
			<p>
				它是我最常用的返现入口之一。优点是商家多、追踪信息清楚，遇到问题时也比较容易通过客服处理。
				推荐朋友的奖励活动也经常比较厚，适合顺手分享给有美国消费需求的人。
			</p>
		</section>

		<section class="copy-section">
			<h2>注册与注册奖励</h2>
			<p>通过推荐链接注册 Rakuten，有机会获得额外奖励。具体金额以 Rakuten 页面当时显示为准。</p>
			<ul>
				<li><a href={referralUrl} target="_blank" rel="noreferrer">Rakuten 注册链接</a></li>
			</ul>
		</section>

		<section class="copy-section">
			<h2>返现网功能介绍</h2>
			<h3>获取返现时间</h3>
			<p>
				一般来说，购买的物品发货后，Rakuten 会显示 pending 返现。某些电子发货或礼品卡类商家可能更快；
				旅行、酒店和需要商家确认的订单可能更慢。
			</p>

			<h3>提现</h3>
			<p>
				Rakuten 的返现不是确认后立刻手动提现吗。账户里确认后的返现会按周期自动发放，差不多 90 天一次，
				常见发放节奏如下：
			</p>
			<figure class="guide-shot">
				<img src="/rakuten-next-payment.png" alt="Rakuten 下一次自动提现时间示例" />
				<figcaption>示例：账户会显示下一次自动付款日期，达到发放条件后会通过 PayPal 或支票打款。</figcaption>
			</figure>
			<p>
				提现方式通常包括 PayPal 和邮寄支票。发放日期前后可能有几天浮动，如果迟迟不到账，可以到客服里提交 ticket。
			</p>

			<h3>追踪与申诉功能</h3>
			<p>
				Rakuten 的购物点击会生成 Shopping Trip。比如你点击 Sephora 后，正常情况下可以看到和这次点击相关的 trip 信息。
				后续也可以在 Cashback Activity 里查看这次点击。
			</p>
			<figure class="guide-shot narrow-shot">
				<img src="/rakuten-cashback-tracking-details.png" alt="Rakuten Cash Back 追踪详情示例" />
				<figcaption>示例：订单追踪成功后，可以看到 Cash Back 金额、确认状态、商家、日期和 Shopping Trip。</figcaption>
			</figure>
			<p>
				如果消费没有被追踪，在 Help 或 Missing Cash Back 里选择对应 shopping trip，填写商家、购买日期、订单号和金额即可。
				经验上，Rakuten 的申诉处理相对友好，信息填完整很重要。
			</p>
			<figure class="guide-shot">
				<img src="/rakuten-missing-cashback-help.png" alt="Rakuten Missing Cash Back Help Center 示例" />
				<figcaption>示例：Help Center 里进入 Missing Cash Back，按提示搜索商家并提交订单信息。</figcaption>
			</figure>
		</section>

		<section class="copy-section">
			<h2>总结</h2>
			<p>
				Rakuten 是返现网站里的老牌平台，订单追踪比较清楚，客服处理体验也不错，还有不错的新户和推荐奖励。
				如果你经常有美国网购、旅行、酒店、机票或开户相关消费，建议养成下单前先查 Rakuten 的习惯。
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

	.back-link {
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
		border-bottom: 1px solid #e2e8f0;
		padding-bottom: 20px;
	}

	.tag {
		display: inline-flex;
		border-radius: 4px;
		background: #3b82f6;
		color: #fff;
		padding: 5px 8px;
		font-size: 13px;
		font-weight: 900;
	}

	.article h1 {
		max-width: 760px;
		margin: 10px 0 0;
		font-size: clamp(30px, 4.5vw, 46px);
		line-height: 1.2;
	}

	.meta {
		margin: 16px 0 0;
		color: #94a3b8;
		font-size: 14px;
	}

	.notice,
	.copy-section,
	.toc {
		margin-top: 24px;
	}

	.notice p,
	.notice li,
	.copy-section p {
		color: #334155;
		font-size: 16px;
		line-height: 1.85;
	}

	.notice p,
	.copy-section p {
		margin: 0 0 14px;
	}

	.notice strong {
		color: #b91c1c;
	}

	a {
		color: #2563eb;
		text-decoration: none;
	}

	a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.rakuten-reward-banner {
		display: block;
		width: 100%;
		margin-top: 18px;
		border: 1px solid #d6deeb;
		border-radius: 8px;
		object-fit: cover;
	}

	.guide-shot {
		margin: 20px 0 0;
		border: 1px solid #d6deeb;
		border-radius: 8px;
		background: #ffffff;
		overflow: hidden;
	}

	.guide-shot img {
		display: block;
		width: 100%;
		height: auto;
	}

	.guide-shot figcaption {
		border-top: 1px solid #e2e8f0;
		background: #f8fafc;
		color: #64748b;
		padding: 10px 14px;
		font-size: 14px;
		line-height: 1.5;
	}

	.narrow-shot {
		max-width: 520px;
	}

	.toc {
		max-width: 360px;
		border: 1px solid #e2e8f0;
		border-radius: 8px;
		background: #ffffff;
	}

	.toc-title {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		border-bottom: 1px solid #e2e8f0;
		padding: 12px 16px;
	}

	.toc-title span {
		color: #64748b;
		font-size: 13px;
	}

	.toc ol {
		display: grid;
		gap: 9px;
		margin: 0;
		padding: 14px 18px 18px;
		list-style: none;
	}

	.toc li {
		display: grid;
		grid-template-columns: 24px minmax(0, 1fr);
		gap: 6px;
		color: #334155;
		font-size: 15px;
		line-height: 1.4;
	}

	.copy-section h2 {
		margin: 0 0 18px;
		border-left: 3px solid #3b82f6;
		padding-left: 14px;
		font-size: 25px;
		line-height: 1.3;
	}

	.copy-section h3 {
		position: relative;
		margin: 26px 0 12px;
		padding-left: 20px;
		font-size: 20px;
	}

	.copy-section h3::before {
		position: absolute;
		top: 0.62em;
		left: 0;
		width: 8px;
		height: 8px;
		border-radius: 999px;
		background: #3b82f6;
		content: '';
	}

	@media (max-width: 720px) {
		.guide-page {
			width: min(100% - 24px, 980px);
			padding-top: 16px;
		}

		.article {
			padding: 18px;
		}

	}
</style>
