<script lang="ts">
	import { typeLabel } from '$lib/cn-banks';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	const bank = $derived(data.bank);
</script>

<svelte:head>
	<title>{bank.name}办卡流程 — 贝利真心为你推荐</title>
</svelte:head>

<main class="page">
	<nav class="breadcrumb">
		<a href="/">主页</a>
		<span>/</span>
		<a href="/cn-banks">大陆银行卡</a>
		<span>/</span>
		<span>{bank.name}</span>
	</nav>

	<header class="header">
		<div class="bankMeta">
			<div>
				<h1>{bank.name}</h1>
				<span class="short">{bank.shortName}</span>
			</div>
			<span class="badge {bank.type}">{typeLabel[bank.type]}</span>
		</div>
		<p class="tagline">{bank.tagline}</p>
	</header>

	{#if bank.activity}
		<section class="activity">
			<h2>当期活动</h2>
			<p>{bank.activity}</p>
		</section>
	{/if}

	<section class="stepsSection">
		<h2>办理步骤</h2>
		<ol class="steps">
			{#each bank.steps as step, i}
				<li class="step">
					<div class="stepLeft">
						<div class="stepNum">{i + 1}</div>
						{#if i < bank.steps.length - 1}
							<div class="stepLine"></div>
						{/if}
					</div>
					<div class="stepBody">
						<h3>{step.title}</h3>
						<p>{step.desc}</p>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<div class="backRow">
		<a class="backBtn" href="/cn-banks">← 查看其他银行</a>
	</div>
</main>

<style>
	.page {
		max-width: 640px;
		margin: 0 auto;
		padding: 40px 24px 80px;
	}

	.breadcrumb {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: 13px;
		color: #9ca3af;
		margin-bottom: 28px;
	}
	.breadcrumb a { color: #6b7280; }
	.breadcrumb a:hover { color: #111827; }

	.header { margin-bottom: 28px; }
	.bankMeta {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 12px;
		margin-bottom: 10px;
	}
	.header h1 { margin: 0 0 4px; font-size: 28px; }
	.short { font-size: 12px; color: #9ca3af; letter-spacing: 1px; }
	.tagline { margin: 0; font-size: 15px; color: #4b5563; line-height: 1.6; }

	.badge {
		flex-shrink: 0;
		display: inline-block;
		padding: 4px 10px;
		font-size: 12px;
		font-weight: 500;
		border-radius: 999px;
	}
	.badge.online  { background: #d1fae5; color: #065f46; }
	.badge.offline { background: #fef3c7; color: #92400e; }
	.badge.hybrid  { background: #ede9fe; color: #5b21b6; }

	/* activity block */
	.activity {
		background: #ecfdf5;
		border-radius: 12px;
		padding: 16px 20px;
		margin-bottom: 28px;
	}
	.activity h2 { margin: 0 0 8px; font-size: 15px; color: #065f46; }
	.activity p  { margin: 0; font-size: 14px; color: #065f46; line-height: 1.7; }

	/* steps */
	.stepsSection h2 {
		font-size: 15px;
		color: #6b7280;
		font-weight: 500;
		margin: 0 0 20px;
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}
	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0;
	}
	.step {
		display: flex;
		gap: 16px;
	}

	.stepLeft {
		display: flex;
		flex-direction: column;
		align-items: center;
		flex-shrink: 0;
	}
	.stepNum {
		width: 32px;
		height: 32px;
		border-radius: 50%;
		background: #111827;
		color: #fff;
		font-size: 14px;
		font-weight: 700;
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}
	.stepLine {
		width: 2px;
		flex: 1;
		min-height: 20px;
		background: #e5e7eb;
		margin: 6px 0;
	}

	.stepBody {
		padding-bottom: 28px;
		flex: 1;
	}
	.step:last-child .stepBody { padding-bottom: 0; }

	.stepBody h3 {
		margin: 4px 0 8px;
		font-size: 16px;
		color: #111827;
	}
	.stepBody p {
		margin: 0;
		font-size: 14px;
		color: #4b5563;
		line-height: 1.7;
		white-space: pre-line;
	}

	.backRow { margin-top: 48px; }
	.backBtn {
		display: inline-block;
		font-size: 14px;
		color: #6b7280;
		padding: 10px 16px;
		border: 1px solid #e5e7eb;
		border-radius: 10px;
	}
	.backBtn:hover { color: #111827; border-color: #d1d5db; }

	:global(body.dark) .header h1,
	:global(body.dark) .stepBody h3 { color: #f3f4f6; }
	:global(body.dark) .tagline,
	:global(body.dark) .stepBody p { color: #cbd5e1; }
	:global(body.dark) .stepLine { background: #374151; }
	:global(body.dark) .stepNum { background: #f3f4f6; color: #111827; }
	:global(body.dark) .activity { background: rgba(16,185,129,0.1); }
	:global(body.dark) .activity h2,
	:global(body.dark) .activity p { color: #a7f3d0; }
	:global(body.dark) .backBtn { border-color: #374151; color: #9ca3af; }
</style>
