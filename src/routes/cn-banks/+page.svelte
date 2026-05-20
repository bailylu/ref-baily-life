<script lang="ts">
	import { banks, typeLabel } from '$lib/cn-banks';
</script>

<svelte:head>
	<title>中国大陆银行官方办卡 — 贝利真心为你推荐</title>
</svelte:head>

<main class="page">
	<a class="back" href="/">← 返回主页</a>

	<header class="pageHeader">
		<h1>中国大陆银行官方办卡</h1>
		<p>官方合作渠道 · 认证客户经理对接 · 活动内容按期更新</p>
	</header>

	<section class="list">
		{#each banks as bank (bank.id)}
			<div class="card" style="background: {bank.color};">
				<div class="cardLeft">
					<span class="badge">{typeLabel[bank.type]}</span>
					<h2 class="bankName">{bank.name}</h2>
					<p class="bankShort">{bank.shortName}</p>
					<div class="btns">
						<a class="btnWhite" href="/cn-banks/{bank.id}">立即办理</a>
						<a class="btnGhost" href="/cn-banks/{bank.id}#steps">查看步骤</a>
					</div>
				</div>
				<div class="cardRight">
					<p class="actLabel">当期活动</p>
					{#if bank.activity}
						<p class="actContent">{bank.activity}</p>
					{:else}
						<p class="actEmpty">活动信息更新中，<br/>联系客户经理了解最新详情。</p>
					{/if}
				</div>
			</div>
		{/each}
	</section>
</main>

<style>
	.page {
		max-width: 900px;
		margin: 0 auto;
		padding: 48px 24px 96px;
	}

	.back { display: inline-block; font-size: 13px; color: #6b7280; margin-bottom: 32px; }
	.back:hover { color: #111827; }

	.pageHeader { margin-bottom: 40px; }
	.pageHeader h1 {
		margin: 0 0 8px;
		font-size: 28px;
		font-weight: 700;
		color: #0f172a;
		letter-spacing: -0.5px;
	}
	.pageHeader p { margin: 0; font-size: 14px; color: #9ca3af; }

	/* ── cards ── */
	.list { display: flex; flex-direction: column; gap: 16px; }

	.card {
		display: grid;
		grid-template-columns: 260px 1fr;
		border-radius: 20px;
		overflow: hidden;
		min-height: 210px;
	}
	@media (max-width: 580px) { .card { grid-template-columns: 1fr; } }

	/* left */
	.cardLeft {
		padding: 28px 26px 26px;
		display: flex;
		flex-direction: column;
	}
	.badge {
		display: inline-block;
		width: fit-content;
		padding: 4px 10px;
		background: rgba(0,0,0,0.18);
		color: rgba(255,255,255,0.9);
		border-radius: 999px;
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.3px;
		margin-bottom: 14px;
	}
	.bankName {
		margin: 0 0 4px;
		font-size: 28px;
		font-weight: 700;
		color: #fff;
		letter-spacing: -0.5px;
		line-height: 1.1;
	}
	.bankShort {
		margin: 0;
		font-size: 11px;
		color: rgba(255,255,255,0.45);
		letter-spacing: 2.5px;
		text-transform: uppercase;
		flex: 1;
	}
	.btns {
		display: flex;
		flex-direction: column;
		gap: 8px;
		margin-top: 20px;
	}
	.btnWhite {
		display: block;
		padding: 11px 0;
		background: #fff;
		color: #111827;
		border-radius: 10px;
		font-size: 14px;
		font-weight: 600;
		text-align: center;
		text-decoration: none;
		transition: opacity 0.15s;
	}
	.btnWhite:hover { opacity: 0.88; }
	.btnGhost {
		display: block;
		padding: 11px 0;
		background: rgba(0,0,0,0.15);
		color: rgba(255,255,255,0.85);
		border-radius: 10px;
		font-size: 14px;
		font-weight: 500;
		text-align: center;
		text-decoration: none;
		transition: background 0.15s;
	}
	.btnGhost:hover { background: rgba(0,0,0,0.25); }

	/* right */
	.cardRight {
		padding: 28px 32px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.actLabel {
		margin: 0;
		font-size: 11px;
		font-weight: 600;
		color: rgba(255,255,255,0.5);
		letter-spacing: 1.5px;
		text-transform: uppercase;
	}
	.actContent {
		margin: 0;
		font-size: 16px;
		color: #fff;
		line-height: 1.75;
	}
	.actEmpty {
		margin: 0;
		font-size: 15px;
		color: rgba(255,255,255,0.3);
		line-height: 1.75;
	}
</style>
