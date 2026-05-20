<script lang="ts">
	const referralUrl = 'https://www.topcashback.com/ref/bailylu';

	const toc = [
		'关于 TopCashback',
		'注册与奖励',
		'基本功能',
		'追踪和返现时间',
		'拿钱方法',
		'Missing Cashback',
		'总结'
	];

	const statusRows = [
		['Pending', '商家已经追踪到订单，等待确认。'],
		['Confirmed', '商家确认订单有效，通常还不能立刻提现。'],
		['Payable', '返现已经可以领取，可以选择提现方式。'],
		['Claimed', '已经完成提现或兑换。']
	];
</script>

<svelte:head>
	<title>TCB 返利教程 - 贝利真心为你推荐</title>
	<meta name="robots" content="noindex,nofollow" />
</svelte:head>

<main class="guide-page">
	<a class="back-link" href="/">返回推荐列表</a>

	<article class="article">
		<header class="article-head">
			<span class="tag">高收益返利</span>
			<h1>返现网站 TopCashback（TCB）使用指南</h1>
			<p class="meta">适合美国网购、开户、机票酒店和信用卡活动前先查一遍。</p>
		</header>

		<section class="notice">
			<p>
				TopCashback 简称 TCB，是我会长期保留的返利入口之一。通过推荐链接注册后，再从 TCB 跳转到商家完成有效消费，
				有机会拿到最高 <strong>$50</strong> 新户奖励。活动细则会变，金额和要求以打开后的页面为准。
			</p>
			<ul>
				<li><a href={referralUrl} target="_blank" rel="noreferrer">TopCashback 注册链接</a>：先注册，再从 TCB 搜索商家跳转。</li>
				<li>如果注册页面提示输入优惠码，可以按页面说明填写；不要和推荐链接奖励重复理解。</li>
				<li>美国开户、酒店、机票、信用卡消费前都建议先查一次，很多时候是额外多拿一笔钱。</li>
			</ul>
		</section>

		<img class="tcb-referral-banner" src="/tcb-referral-banner.png" alt="TopCashback Refer and earn $50" />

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
			<h2>关于 TopCashback</h2>
			<p>
				返利网站的原理都差不多：平台把用户带给商家，商家给平台佣金，平台再把其中一部分返给用户。
				TCB 的特点是返利比例经常比较高，提现方式也比较灵活。
			</p>
			<p>
				我更建议把它当成“消费前检查清单”：只要准备美国网购、订酒店机票、开户、办信用卡或买礼品卡，
				先搜一下 TCB，有返利就从 TCB 入口进去，没有返利再正常下单。
			</p>
		</section>

		<section class="copy-section">
			<h2>注册与奖励</h2>
			<p>
				通过推荐链接注册后，新户奖励通常需要在规定时间内完成一笔符合条件的消费。最关键的是：
				不要直接去商家官网下单，要先从 TCB 搜索商家并点击跳转。
			</p>
			<ul>
				<li><a href={referralUrl} target="_blank" rel="noreferrer">TopCashback 注册链接</a></li>
				<li>注册完成后，可以先看账户首页是否出现新户奖励记录或待确认金额。</li>
				<li>中文站、英文站和不同活动入口的奖励可能不同，实际以页面当时显示为准。</li>
			</ul>
			<p>
				如果页面显示奖励已经进入待确认状态，说明注册和首笔消费大概率已经被系统追踪到。后面只需要等商家确认。
			</p>
		</section>

		<section class="copy-section">
			<h2>基本功能</h2>
			<h3>返利网站</h3>
			<p>
				TCB 最基本的功能就是返现。你在 TCB 里搜索商家，点进商家官网完成购买，订单符合条件后，
				就会从这笔消费里拿到一定比例返现。
			</p>
			<ul>
				<li>比如搜索 Sephora、eBay、酒店、机票网站，就能看到当前返利比例。</li>
				<li>点击前先看条款，尤其是礼品卡、优惠码、App 下单、第三方支付是否排除。</li>
				<li>跳转后尽量一次完成下单，中途不要换浏览器、换设备或从别的返利入口重新进入。</li>
			</ul>
			<figure class="guide-shot">
				<img src="/tcb-merchant-cashback-example.png" alt="TopCashback 商家返现页面示例" />
				<figcaption>示例：进入商家页面后，确认返利比例和条款，再点击返现按钮跳转。</figcaption>
			</figure>
		</section>

		<section class="copy-section">
			<h2>追踪和返现时间</h2>
			<p>
				一般来说，东西发货后，TCB 会先出现待确认记录。不同商家速度不一样：有些电商很快，
				酒店、旅行、金融类活动通常会慢一些。
			</p>
			<figure class="guide-shot compact-shot">
				<img src="/tcb-account-cashback-status.png" alt="TopCashback 账户返现状态记录示例" />
				<figcaption>示例：账户里可以看到每笔返现的金额和状态，claimed 表示已经领取。</figcaption>
			</figure>
			<div class="status-grid">
				{#each statusRows as row}
					<div>
						<strong>{row[0]}</strong>
						<span>{row[1]}</span>
					</div>
				{/each}
			</div>
			<p>
				看到 Pending 或 Confirmed，说明订单已经进入系统；等到 Payable，才是真正可以拿走的钱。
				如果超过正常时间还没出现记录，再考虑提交申诉。
			</p>
		</section>

		<section class="copy-section">
			<h2>拿钱方法</h2>
			<p>
				TCB 的提现方式比较灵活。返利变成 Payable 后，可以在账户里选择当时支持的方式，例如 ACH 银行转账、
				PayPal、Amazon 礼品卡、AMEX 礼品卡或其他礼品卡。
			</p>
			<p>
				有些礼品卡提现会给额外奖励，比如 3% 到 5% 左右的 bonus。金额大的时候，可以比较一下现金提现和礼品卡兑换哪个更划算。
			</p>
			<figure class="guide-shot payout-shot">
				<img src="/tcb-cash-out-methods.png" alt="TopCashback Cash Out 提现方式示例" />
				<figcaption>示例：Cash Out 页面会显示可提现金额，以及 Venmo、虚拟卡、礼品卡等兑换方式。</figcaption>
			</figure>
		</section>

		<section class="copy-section">
			<h2>Missing Cashback</h2>
			<p>
				如果你确定是从 TCB 跳转下单，但 7 天左右仍然没有看到订单记录，可以去 Account 或 Customer Care 里提交
				Missing Cashback。
			</p>
			<p>
				提交前准备好商家名称、订单号、下单日期、金额和截图。信息越完整，商家核对越快。
			</p>
			<figure class="guide-shot">
				<img src="/tcb-missing-cashback-service.png" alt="TopCashback Missing Cash Back 客服入口示例" />
				<figcaption>示例：Customer Service 页面里选择 Missing Cash Back，然后点击 Continue 提交申诉。</figcaption>
			</figure>
		</section>

		<section class="copy-section">
			<h2>总结</h2>
			<p>
				TCB 的核心价值很简单：返利比例经常高，确认后提现灵活，还能申诉漏追踪订单。我自己已经通过这个网站
				累计赚取过上千刀返利，所以它不是“可有可无”的小工具，而是美国消费前很值得顺手检查的一步。
			</p>
			<p>
				尤其是开户、酒店、机票、信用卡相关消费，先查一次 TCB，很多时候就是多拿一笔额外奖励。
			</p>
			<figure class="guide-shot compact-shot">
				<img src="/tcb-account-overview-earnings.png" alt="TopCashback 账户累计返现收益示例" />
				<figcaption>示例：账户概览里可以看到已领取、待确认和累计返现金额。</figcaption>
			</figure>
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
		background: #0f766e;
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

	.tcb-referral-banner {
		display: block;
		width: 100%;
		margin-top: 18px;
		border: 1px solid #d6deeb;
		border-radius: 8px;
		object-fit: cover;
	}

	.guide-shot {
		margin: 22px 0 0;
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

	.compact-shot {
		max-width: 780px;
	}

	.payout-shot {
		max-width: 765px;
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
		border-left: 3px solid #0f766e;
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
		background: #0f766e;
		content: '';
	}

	.status-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 10px;
		margin: 18px 0;
	}

	.status-grid div {
		border: 1px solid #d6deeb;
		border-radius: 8px;
		background: #f8fafc;
		padding: 14px;
	}

	.status-grid strong,
	.status-grid span {
		display: block;
	}

	.status-grid strong {
		color: #0f766e;
		font-size: 15px;
	}

	.status-grid span {
		margin-top: 6px;
		color: #475569;
		font-size: 13px;
		line-height: 1.6;
	}

	@media (max-width: 720px) {
		.guide-page {
			width: min(100% - 24px, 980px);
			padding-top: 16px;
		}

		.article {
			padding: 18px;
		}

		.status-grid {
			grid-template-columns: 1fr;
		}

	}
</style>
