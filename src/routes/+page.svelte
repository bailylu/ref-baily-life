<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import MemberAuth from '$lib/MemberAuth.svelte';
	import { onMount } from 'svelte';
	import type { Category, Site } from '$lib/ref-data';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	const sites = $derived(data.sites as Site[]);
	const settings = $derived(data.settings);
	const categories = $derived(data.categories as Category[]);

	let query = $state('');
	let activeCategory = $state('全部');
	let inlineLogos = $state<Record<number, string>>({});
	let brokenLogoIds = $state(new Set<number>());
	let copiedSiteId = $state<number | null>(null);
	let showMemberLogin = $state(false);

	function copyLink(event: MouseEvent, site: Site) {
		event.preventDefault();
		event.stopPropagation();
		// 小程序口令、邀请码这类不是网址的，原样复制
		const url = isOpenable(site.url) ? new URL(normalizeUrl(site.url), window.location.origin).href : site.url;
		navigator.clipboard.writeText(url).then(() => {
			copiedSiteId = site.id;
			setTimeout(() => { copiedSiteId = null; }, 1800);
		});
	}
	let editMode = $state(false);
	const editModeStorageKey = 'ref-baily-edit-mode';
	const adminEditMode = $derived(Boolean(data.loggedIn && editMode));
	let showLogin = $state(false);
	let mobileMenuOpen = $state(false);
	let showSiteEditor = $state(false);
	let showCategoryEditor = $state(false);
	let reminderSite = $state<Site | null>(null);
	let reminderTarget = $state('');
	let fetchingMetadata = $state(false);
	let tagDraft = $state('');
	let editor = $state({
		id: '',
		name: '',
		url: '',
		logo: '',
		desc: '',
		tutorialUrl: '',
		altUrl: '',
		showReminderQr: false,
		category: '数字服务与好物',
		tags: '',
		sort: '100',
		featured: false,
		hidden: false
	});

	const wechatQr = '/wechat-qrcode.jpg';
	const reminderQr = '/reminder-qrcode.jpg';
	const creatorLogo = '/baily-avatar.jpg';
	const creatorServiceUrl = 'https://wx.zsxq.com/group/15555858118552';

	// 贝利说旗下其他站点，链接都已实测可访问
	const siblingProducts = [
		{ name: '贝利说TV', url: 'https://www.baily.life' },
		{ name: '美卡之路', url: 'https://meika.baily.life' },
		{ name: '贝利卡管家', url: 'https://card.baily.life' },
		{ name: '买分快报', url: 'https://points.baily.life' },
		{ name: '美国地址库', url: 'https://dizhi.baily.life' },
		{ name: '记一笔', url: 'https://jyb.baily.life' },
		{ name: 'Will', url: 'https://will.baily.life' }
	];

	const footerNotes = [
		{
			id: 'usage-note',
			label: '使用说明'
		},
		{
			id: 'privacy-note',
			label: '隐私保护'
		},
		{
			id: 'disclaimer-note',
			label: '免责声明'
		},
		{
			id: 'update-note',
			label: '更新反馈'
		}
	];

	const visibleSites = $derived(
		sites.filter((site) => {
			const keyword = query.trim().toLowerCase();
			const inCategory = keyword || activeCategory === '全部' || site.category === activeCategory;
			const inSearch =
				!keyword ||
				site.name.toLowerCase().includes(keyword) ||
				site.desc.toLowerCase().includes(keyword) ||
				site.catelog.toLowerCase().includes(keyword) ||
				site.category.toLowerCase().includes(keyword) ||
				site.tags.some((tag) => tag.toLowerCase().includes(keyword));
			return inCategory && inSearch;
		}).toSorted(
			(a, b) =>
				Number(b.featured) - Number(a.featured) ||
				a.sort - b.sort ||
				a.id - b.id
		)
	);

	const featuredSites = $derived(
		sites
			.filter((site) => site.featured)
			.sort((a, b) => a.sort - b.sort || a.id - b.id)
			.slice(0, 10)
	);

	const fallbackFeaturedSites = $derived(
		[2, 1, 46, 49, 34, 15, 14, 18, 39, 55]
			.map((id) => sites.find((site) => site.id === id))
			.filter((site): site is Site => Boolean(site))
	);

	const marqueeSites = $derived(
		(sites.length ? sites : fallbackFeaturedSites)
			.toSorted(
				(a, b) =>
					Number(b.featured) - Number(a.featured) ||
					a.sort - b.sort ||
					a.id - b.id
			)
			.slice(0, 10)
	);

	// 服务端单独取，不受列表 hidden 影响；D1 不可用时回退到列表里找
	const cashbackBoostSites = $derived(
		(data.cashbackSites as Site[] | undefined)?.length
			? (data.cashbackSites as Site[])
			: [2, 1]
					.map((id) => sites.find((site) => site.id === id))
					.filter((site): site is Site => Boolean(site))
	);

	const selectedTags = $derived(parseTags(editor.tags));
	const tagOptions = $derived(
		Array.from(new Set([...sites.flatMap((site) => site.tags), ...selectedTags]))
			.filter(Boolean)
			.toSorted((a, b) => a.localeCompare(b, 'zh-Hans-CN'))
	);

	function normalizeUrl(url: string) {
		if (!isOpenable(url)) return '#';
		return withScheme(url);
	}

	function withScheme(url: string) {
		const value = url.trim();
		return value.startsWith('/') || /^https?:\/\//i.test(value) ? value : `https://${value}`;
	}

	/** 能在浏览器里打开的才算链接；「邀请码656367」「#小程序://…」不算 */
	function isOpenable(url: string) {
		const value = url.trim();
		if (!value || value.startsWith('#')) return false;
		if (value.startsWith('/')) return !value.startsWith('//');
		try {
			return new URL(withScheme(value)).hostname.includes('.');
		} catch {
			return false;
		}
	}

	function opensNewTab(url: string) {
		return isOpenable(url) && !isInternalUrl(url);
	}

	function hasUrl(url: string) {
		return isOpenable(url);
	}

	function isInternalUrl(url: string) {
		return url.trim().startsWith('/');
	}

	function displayUrlLabel(url: string) {
		if (isInternalUrl(url)) return '';
		if (!isOpenable(url)) return url.trim();
		return normalizeUrl(url).replace(/^https?:\/\//, '');
	}

	function logoSrc(site: Site) {
		const logo = site.logo || inlineLogos[site.id];
		if (!logo) return '';
		if (logo.startsWith('data:')) return logo;
		if (/^https?:\/\//i.test(logo)) return logo;
		return '';
	}

	function initial(name: string) {
		return name.trim().slice(0, 1).toUpperCase();
	}

	function markLogoBroken(id: number) {
		brokenLogoIds = new Set([...brokenLogoIds, id]);
	}

	function parseTags(value: string) {
		return value
			.split(/[,，\n]/)
			.map((tag) => tag.trim())
			.filter(Boolean)
			.slice(0, 8);
	}

	function setEditorTags(tags: string[]) {
		editor.tags = Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)))
			.slice(0, 8)
			.join(', ');
	}

	function toggleEditorTag(tag: string) {
		setEditorTags(
			selectedTags.includes(tag) ? selectedTags.filter((item) => item !== tag) : [...selectedTags, tag]
		);
	}

	function addEditorTag() {
		const tag = tagDraft.trim();
		if (!tag) return;
		setEditorTags([...selectedTags, tag]);
		tagDraft = '';
	}

	function addEditorTagOnKey(event: KeyboardEvent) {
		if (event.isComposing || event.key !== 'Enter') return;
		event.preventDefault();
		addEditorTag();
	}

	function setAdminEditMode(next: boolean) {
		editMode = next;
		if (typeof sessionStorage === 'undefined') return;

		if (next && data.loggedIn) {
			sessionStorage.setItem(editModeStorageKey, '1');
		} else {
			sessionStorage.removeItem(editModeStorageKey);
		}
	}

	function reminderText(site: Site) {
		if (site.url === '/cib-credit-card') {
			return '可以加 izandiy 办理。扫码添加微信，方便后续确认兴业团办进度。';
		}
		if (site.url === '/citic-credit-card') {
			return '扫码添加微信咨询中信信用卡申请，方便确认最新活动和申请入口。';
		}
		return site.desc.trim();
	}

	function isReminderOnlySite(site: Site) {
		return site.url === '/cib-credit-card' || site.url === '/citic-credit-card';
	}

	function shouldShowReminderQr(site: Site) {
		return site.showReminderQr || isReminderOnlySite(site);
	}

	function cardHref(site: Site) {
		return isReminderOnlySite(site) ? '#' : normalizeUrl(site.url);
	}

	function hasNavigableUrl(site: Site) {
		return hasUrl(site.url) && !isReminderOnlySite(site);
	}

	// targetUrl 用于「链接 2」：提醒弹窗里的「继续访问」要跳回用户点的那一个
	function openWithReminder(event: MouseEvent, site: Site, targetUrl?: string) {
		const url = targetUrl || site.url;
		if (isReminderOnlySite(site)) {
			event.preventDefault();
			reminderSite = site;
			reminderTarget = url;
			return;
		}
		if (isInternalUrl(url)) return;
		if (!reminderText(site) && hasUrl(url)) return;
		event.preventDefault();
		if (reminderText(site)) {
			reminderSite = site;
			reminderTarget = url;
		}
	}

	function openCreateSite(category = activeCategory === '全部' ? '数字服务与好物' : activeCategory) {
		editor = {
			id: '',
			name: '',
			url: '',
			logo: '',
			desc: '',
			tutorialUrl: '',
			altUrl: '',
			showReminderQr: false,
			category,
			tags: '',
			sort: '100',
			featured: false,
			hidden: false
		};
		tagDraft = '';
		showSiteEditor = true;
	}

	function openEditSite(site: Site) {
		editor = {
			id: String(site.id),
			name: site.name,
			url: site.url,
			logo: site.logo,
			desc: site.desc,
			tutorialUrl: site.tutorialUrl,
			altUrl: site.altUrl ?? '',
			showReminderQr: site.showReminderQr,
			category: site.category,
			tags: site.tags.join(', '),
			sort: String(site.sort),
			featured: Boolean(site.featured),
			hidden: Boolean(site.hide)
		};
		tagDraft = '';
		showSiteEditor = true;
	}

	async function fetchMetadata() {
		if (!editor.url.trim()) return;
		fetchingMetadata = true;
		try {
			const response = await fetch(`/api/metadata?url=${encodeURIComponent(editor.url.trim())}`);
			if (!response.ok) return;
			const metadata = await response.json();
			if (metadata.title && !editor.name) editor.name = metadata.title;
			if (metadata.description && !editor.desc) editor.desc = metadata.description;
			if (metadata.icon && !editor.logo) editor.logo = metadata.icon;
			// 不用跳转后的网址覆盖，否则邀请码会丢
			if (isOpenable(editor.url)) editor.url = withScheme(editor.url);
		} finally {
			fetchingMetadata = false;
		}
	}

	function closeOnBackdropKey(event: KeyboardEvent, close: () => void) {
		if (event.key === 'Escape') {
			close();
			return;
		}

		if (event.currentTarget === event.target && (event.key === 'Enter' || event.key === ' ')) {
			close();
		}
	}

	function clearSearchOnEscape(event: KeyboardEvent) {
		if (event.key === 'Escape') query = '';
	}

	onMount(async () => {
		if (!data.logoVersion) return;
		try {
			const response = await fetch(`/api/logos?v=${data.logoVersion}`);
			if (response.ok) inlineLogos = await response.json();
		} catch {
			// 加载不到就显示名称首字
		}
	});

	async function memberChanged() {
		await invalidateAll();
		showMemberLogin = false;
	}

	$effect(() => {
		if (typeof document === 'undefined') return;
		if (!mobileMenuOpen) return;

		const onDocumentClick = (event: MouseEvent) => {
			const target = event.target as HTMLElement | null;
			// 开关按钮自己负责切换，别在冒泡阶段又被关掉
			if (target?.closest('.nav-toggle')) return;
			// 菜单项点完就收起，其余点击视为点在外面
			mobileMenuOpen = false;
		};

		document.addEventListener('click', onDocumentClick);
		return () => document.removeEventListener('click', onDocumentClick);
	});

	$effect(() => {
		if (typeof window === 'undefined' || typeof document === 'undefined') return;
		const media = window.matchMedia('(prefers-color-scheme: dark)');
		const syncSystemTheme = () => document.body.classList.toggle('dark', media.matches);
		syncSystemTheme();
		// /sign-in 会跳到这里：?login=1 时直接打开弹窗
		const params = new URLSearchParams(window.location.search);
		if (params.get('login') === '1' && !data.user) {
			showMemberLogin = true;
			params.delete('login');
			const next = `${window.location.pathname}${params.toString() ? `?${params}` : ''}${window.location.hash}`;
			window.history.replaceState({}, '', next);
		}
		media.addEventListener('change', syncSystemTheme);
		return () => media.removeEventListener('change', syncSystemTheme);
	});

	$effect(() => {
		if (typeof sessionStorage === 'undefined') return;

		if (!data.loggedIn) {
			sessionStorage.removeItem(editModeStorageKey);
			editMode = false;
			return;
		}

		editMode = sessionStorage.getItem(editModeStorageKey) === '1';
	});
</script>

<svelte:head>
	<title>贝利真心为你推荐</title>
	<meta
		name="description"
		content="贝利说推荐入口，收集返现、开户、支付、eSIM、理赔和实用工具链接。"
	/>
</svelte:head>

<main class="shell">
	<header class="topbar">
		<a class="brand" href="/" aria-label="贝利推荐">
			<span class="brand-mark" aria-hidden="true">
				<span>ref</span>
			</span>
			<span>
				<strong>贝利真心为你推荐</strong>
				<small>ref.baily.life</small>
			</span>
		</a>
		<div class="nav-wrap">
			<button
				type="button"
				class="nav-toggle"
				aria-expanded={mobileMenuOpen}
				aria-controls="topbar-nav"
				aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
				onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
			>
				<span aria-hidden="true">{mobileMenuOpen ? '✕' : '☰'}</span>
			</button>
			<nav id="topbar-nav" class="nav-actions" class:open={mobileMenuOpen} aria-label="页面操作">
			<a href="https://www.baily.life" target="_blank" rel="noreferrer">主页</a>
			<a href={creatorServiceUrl} target="_blank" rel="noreferrer">知识星球</a>
			{#if data.user}
				<button
					type="button"
					class="nav-button user-entry account-link"
					title={data.user.email || data.user.display_name}
					onclick={() => (showMemberLogin = true)}
				>
					{data.user.vip_status === 'active' ? 'VIP 账号' : '我的账号'}
				</button>
			{:else}
				<button
					type="button"
					class="nav-button account-link"
					onclick={() => (showMemberLogin = true)}
				>
					<span class="desktop-label">登录 / 注册</span><span class="mobile-label">登录</span>
				</button>
			{/if}
			{#if data.loggedIn}
				<button type="button" class="nav-button" onclick={() => openCreateSite()}>新增推荐</button>
				<button type="button" class="nav-button" onclick={() => (showCategoryEditor = true)}>新分类</button>
				<button type="button" class="nav-button" class:active={adminEditMode} onclick={() => setAdminEditMode(!adminEditMode)}>
					{adminEditMode ? '完成' : '编辑'}
				</button>
				<a href="/admin#ai">连接 AI</a>
				<form method="POST" action="?/logout">
					<button class="nav-button" onclick={() => setAdminEditMode(false)}>退出</button>
				</form>
			{/if}
			</nav>
		</div>
	</header>

	<section class="hero">
		<div class="hero-copy">
			<p class="eyebrow">Baily's referral desk</p>
			<h1>返现、开户、工具和好物推荐</h1>
			<p class="lead">
				精选我自己常用和认真筛过的返利、开户、信用卡、券商、支付、eSIM、旅行理赔和实用好物入口，帮你少走弯路，多拿奖励，快速找到真正值得点开的链接。
			</p>
		</div>
		<div class="search-panel">
			<label for="search">搜索推荐</label>
			<div class="hero-search-row">
				<input
					id="search"
					bind:value={query}
					type="search"
					placeholder="输入 Rakuten、eSIM、证券、AirHelp..."
					autocomplete="off"
					onkeydown={clearSearchOnEscape}
				/>
				<button type="button" aria-label="清空搜索" onclick={() => (query = '')}>×</button>
			</div>
			<div class="quick-stats">
				{#if data.user?.vip_status === 'active'}<span>VIP 已开通</span>{/if}
				{#if data.loggedIn}<span>管理模式已登录</span>{/if}
			</div>
			{#if form?.error}
				<p class="form-message error">{form.error}</p>
			{/if}
			{#if form?.success}
				<p class="form-message success">{form.success}</p>
			{/if}
		</div>
	</section>

	<div class="mobile-featured-marquee" aria-label="热门推荐">
			<div class="marquee-track">
				{#each marqueeSites as site}
					<a class="featured-link" href={normalizeUrl(site.url)} target={opensNewTab(site.url) ? '_blank' : undefined} rel={opensNewTab(site.url) ? 'noreferrer' : undefined} onclick={(event) => openWithReminder(event, site)}>
						<span>{site.name}</span>
						<small>{site.category}</small>
					</a>
				{/each}
				{#each marqueeSites as site}
					<a class="featured-link" href={normalizeUrl(site.url)} target={opensNewTab(site.url) ? '_blank' : undefined} rel={opensNewTab(site.url) ? 'noreferrer' : undefined} aria-hidden="true" tabindex="-1" onclick={(event) => openWithReminder(event, site)}>
						<span>{site.name}</span>
						<small>{site.category}</small>
					</a>
				{/each}
			</div>
		</div>

	<section class="featured-marquee" aria-label="热门推荐">
		<div class="marquee-track">
			{#each marqueeSites as site}
				<a class="featured-link" href={normalizeUrl(site.url)} target={opensNewTab(site.url) ? '_blank' : undefined} rel={opensNewTab(site.url) ? 'noreferrer' : undefined} onclick={(event) => openWithReminder(event, site)}>
					<span>{site.name}</span>
					<small>{site.category}</small>
				</a>
			{/each}
			{#each marqueeSites as site}
				<a class="featured-link" href={normalizeUrl(site.url)} target={opensNewTab(site.url) ? '_blank' : undefined} rel={opensNewTab(site.url) ? 'noreferrer' : undefined} aria-hidden="true" tabindex="-1" onclick={(event) => openWithReminder(event, site)}>
					<span>{site.name}</span>
					<small>{site.category}</small>
				</a>
			{/each}
		</div>
	</section>

	<section class="content">
		<aside class="category-rail" aria-label="推荐分类">
			<div class="activity-strip" aria-label="推荐活动">
				{#if cashbackBoostSites.length}
					<section class="cashback-boost" aria-label="高收益返利入口">
						<div class="cashback-boost-head">
							<span>不能错过的返利活动</span>
							<strong>注册使用就可得<em>最高 50 美金</em></strong>
						</div>
						<p>美国开户、机票酒店、信用卡消费前，先从返利入口进入，多一次奖励机会。</p>
						<div class="cashback-boost-links">
							{#each cashbackBoostSites as site}
							<a
								href={normalizeUrl(site.url)}
								target={opensNewTab(site.url) ? '_blank' : undefined}
								rel={opensNewTab(site.url) ? 'noreferrer' : undefined}
								onclick={(event) => openWithReminder(event, site)}
								>
									<span>{site.id === 1 ? '去 TCB 领取' : `去 ${site.name.replace('乐天返利网', '').replace('返利网站', '')} 注册`}</span>
									<small>点击申请</small>
								</a>
							{/each}
						</div>
					</section>
				{/if}
			</div>
			<div class="sticky-category-panel">
				<div class="category-list" aria-label="分类筛选">
				<button
					type="button"
				class:active={activeCategory === '全部'}
				onclick={() => (activeCategory = '全部')}
			>
				全部
				<span>{sites.length}</span>
			</button>
			{#each categories as category}
				<button
					type="button"
					class:active={activeCategory === category.name}
					onclick={() => (activeCategory = category.name)}
				>
					<span class="category-label">
						<strong>{category.name}</strong>
						<small>{category.description}</small>
					</span>
					<span>{sites.filter((site) => site.category === category.name).length}</span>
				</button>
			{/each}
			{#if data.loggedIn}
				<button type="button" class="add-category-button" onclick={() => (showCategoryEditor = true)}>
					+ 新增分类
				</button>
			{/if}
			</div>
			<div class="wechat-card" aria-label="关注公众号贝利说TV">
				<div class="wechat-qr" aria-hidden="true">
					{#if wechatQr}
						<img src={wechatQr} alt="" loading="lazy" />
					{:else}
						<span></span>
						<span></span>
						<span></span>
						<small>QR</small>
					{/if}
				</div>
				<div>
					<p>微信公众号</p>
					<h3>贝利说TV</h3>
					<span>欢迎微信搜索关注，一起了解更多实用信息和最新内容。</span>
					</div>
				</div>
				<section class="creator-card creator-card-side" aria-label="加入知识星球">
					<h3>加入贝利的知识星球</h3>
					<p>成为贝利星球云居民，请贝利喝杯咖啡吧！</p>
					<a href={creatorServiceUrl} target="_blank" rel="noreferrer">立即加入</a>
				</section>
				</div>
			</aside>

		<section class="results" aria-live="polite">
			<div class="results-head">
				<div>
					<p>当前分类</p>
					<h2>{query.trim() ? '搜索结果' : activeCategory}</h2>
				</div>
				<div class="results-tools">
					<div class="search-row">
						<label class="visually-hidden" for="search-mobile">搜索推荐</label>
						<input
							id="search-mobile"
							bind:value={query}
							type="search"
							placeholder="搜索 Rakuten、eSIM、证券..."
							autocomplete="off"
							onkeydown={clearSearchOnEscape}
						/>
						{#if query}
							<button type="button" aria-label="清空搜索" onclick={() => (query = '')}>×</button>
						{/if}
					</div>
					<span>{visibleSites.length} 个结果</span>
				</div>
			</div>

			{#if visibleSites.length === 0}
				<div class="empty">没有找到匹配的推荐链接。</div>
			{:else}
				<div class="site-grid">
					{#each visibleSites as site, index}
						{#if !adminEditMode && !query.trim() && index === Math.min(6, visibleSites.length - 1)}
							<article class="site-card creator-site-card" aria-label="知识星球">
								<a class="card-link" href={creatorServiceUrl} target="_blank" rel="noreferrer" aria-label="加入知识星球"></a>
								<div class="site-logo creator-logo" aria-hidden="true">
									<img src={creatorLogo} alt="" loading="lazy" />
								</div>
								<div class="site-main">
									<div class="site-title-row">
										<h3>加入贝利的知识星球</h3>
										<span>↗</span>
									</div>
									<p>成为贝利星球云居民，请贝利喝杯咖啡吧！</p>
									<div class="site-meta">
										<span>知识星球</span>
										<span>实用信息</span>
										<span>会员服务</span>
									</div>
								</div>
							</article>
						{/if}
						<article class="site-card" class:editing={adminEditMode} class:featured={Boolean(site.featured)} class:hidden={Boolean(data.loggedIn && site.hide)}>
							{#if site.featured}
								<span class="featured-star" aria-label="精选推荐">★</span>
							{/if}
							{#if !adminEditMode}
								<a class="card-link" href={cardHref(site)} target={hasNavigableUrl(site) && !isInternalUrl(site.url) ? '_blank' : undefined} rel={hasNavigableUrl(site) && !isInternalUrl(site.url) ? 'noreferrer' : undefined} aria-label={site.name} onclick={(event) => openWithReminder(event, site)}></a>
							{/if}
							<div class="site-logo">
								{#if logoSrc(site) && !brokenLogoIds.has(site.id)}
									<img src={logoSrc(site)} alt="" loading="lazy" onerror={() => markLogoBroken(site.id)} />
								{:else}
									<span>{initial(site.name)}</span>
								{/if}
							</div>
							<div class="site-main">
								<div class="site-title-row">
									<h3>{site.name}</h3>
									{#if hasNavigableUrl(site)}
										<span>↗</span>
									{/if}
								</div>
								<p>{site.desc || site.catelog}</p>
								<div class="site-meta">
									{#if data.loggedIn && site.hide}
										<span class="hidden-status">已隐藏</span>
									{/if}
									<span>{site.category}</span>
									{#each site.tags as tag}
										<span class:warn-tag={tag === '注意条件'}>{tag}</span>
									{/each}
									{#if displayUrlLabel(site.url)}
										<code>{displayUrlLabel(site.url)}</code>
									{/if}
								</div>
								{#if !adminEditMode && site.tutorialUrl?.startsWith('https://thebonusstack.com/bonuses/')}
									<div class="alt-links" aria-label="{site.name} 的开户奖励">
										<a href={site.tutorialUrl} target="_blank" rel="noreferrer">查看开户奖励 ↗</a>
									</div>
								{/if}
								{#if site.altUrl && !adminEditMode}
									<div class="alt-links" aria-label="{site.name} 的可选链接">
										<a
											href={normalizeUrl(site.url)}
											target={opensNewTab(site.url) ? '_blank' : undefined}
											rel={opensNewTab(site.url) ? 'noreferrer' : undefined}
											onclick={(event) => openWithReminder(event, site)}
										>
											链接 1
										</a>
										<a
											href={normalizeUrl(site.altUrl)}
											target={opensNewTab(site.altUrl) ? '_blank' : undefined}
											rel={opensNewTab(site.altUrl) ? 'noreferrer' : undefined}
											onclick={(event) => openWithReminder(event, site, site.altUrl)}
										>
											链接 2
										</a>
									</div>
								{/if}
							</div>
							{#if !adminEditMode && site.url.trim() && !isReminderOnlySite(site)}
								<button
									class="share-btn"
									class:copied={copiedSiteId === site.id}
									type="button"
									aria-label="复制链接"
									onclick={(e) => copyLink(e, site)}
								>
									{#if copiedSiteId === site.id}
										<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
										<span>已复制</span>
									{:else}
										<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
										<span>分享</span>
									{/if}
								</button>
							{/if}
							{#if adminEditMode}
								<div class="card-actions">
									<button type="button" onclick={() => openEditSite(site)}>编辑</button>
									<form method="POST" action="?/removeSite">
										<input type="hidden" name="id" value={site.id} />
										<button onclick={(event) => {
											if (!confirm(`确定删除「${site.name}」吗？`)) event.preventDefault();
										}}>删除</button>
									</form>
								</div>
							{/if}
						</article>
					{/each}
				</div>
			{/if}
		</section>
	</section>

	<section class="creator-card creator-card-footer" aria-label="推荐站搭建服务">
		<div>
			<span>想拥有自己的推荐站？</span>
			<h3>加入知识星球，一起搭建推荐入口、整理返利资源、建立互推机制。</h3>
		</div>
		<a href={creatorServiceUrl} target="_blank" rel="noreferrer">查看知识星球</a>
	</section>

	<section class="site-notes" aria-label="网站说明">
		<footer class="site-footer">
			<div class="footer-main">
				<div class="footer-brand">
					<h2>贝利真心为你推荐</h2>
					<p>
						精选我自己常用和认真筛过的返利、开户、信用卡、券商、支付、eSIM 和实用好物入口，帮你少走弯路，多拿奖励。
					</p>
				</div>

				<nav class="footer-col" aria-label="站内">
					<h2>站内</h2>
					<ul>
						{#each footerNotes.filter((note) => note.id === 'usage-note' || note.id === 'update-note') as note}
							<li><a href={'#' + note.id}>{note.label}</a></li>
						{/each}
						<li><a href={creatorServiceUrl} target="_blank" rel="noreferrer">知识星球</a></li>
					</ul>
				</nav>

				<nav class="footer-col" aria-label="条款">
					<h2>条款</h2>
					<ul>
						{#each footerNotes.filter((note) => note.id === 'privacy-note' || note.id === 'disclaimer-note') as note}
							<li><a href={'#' + note.id}>{note.label}</a></li>
						{/each}
					</ul>
				</nav>
			</div>

			<nav class="footer-products" aria-label="贝利的其他项目">
				<h2>贝利的其他项目</h2>
				<ul>
					{#each siblingProducts as product}
						<li><a href={product.url} target="_blank" rel="noreferrer">{product.name}</a></li>
					{/each}
				</ul>
			</nav>

			<div class="footer-bottom">
				<span>© {new Date().getFullYear()} 贝利真心为你推荐</span>
				<p class="footer-disclaimer">本站部分外链为推荐链接，不影响你的价格与权益。</p>
				{#if !data.loggedIn}
					<button type="button" class="admin-secret-button" onclick={() => (showLogin = true)}>管理入口</button>
				{/if}
			</div>
		</footer>
	</section>

	{#if showMemberLogin}
		<div
			class="modal-backdrop member-login-backdrop"
			role="button"
			tabindex="0"
			aria-label="关闭登录窗口"
			onclick={(event) => {
				if (event.currentTarget === event.target) showMemberLogin = false;
			}}
			onkeydown={(event) => closeOnBackdropKey(event, () => (showMemberLogin = false))}
		>
			<section class="modal member-login-modal" role="dialog" aria-modal="true" aria-label="登录或注册" tabindex="-1">
				<button class="modal-close" type="button" onclick={() => (showMemberLogin = false)}>×</button>
				<MemberAuth user={data.user} onDone={memberChanged} />
			</section>
		</div>
	{/if}

	{#if showLogin}
		<div class="modal-backdrop" role="button" tabindex="0" aria-label="关闭管理模式窗口" onclick={(event) => { if (event.currentTarget === event.target) showLogin = false; }} onkeydown={(event) => closeOnBackdropKey(event, () => (showLogin = false))}>
			<section class="modal small-modal" role="dialog" aria-modal="true" tabindex="-1">
				<button class="modal-close" type="button" onclick={() => (showLogin = false)}>×</button>
				<h2>进入管理模式</h2>
				<p>登录后可以直接在当前页面新增、编辑、删除推荐和分类。</p>
				<form method="POST" action="?/login" class="modal-form">
					<input name="password" type="password" placeholder="管理密码" required />
					<button class="primary-button">登录</button>
				</form>
			</section>
		</div>
	{/if}

	{#if showCategoryEditor}
		<div class="modal-backdrop" role="button" tabindex="0" aria-label="关闭分类窗口" onclick={(event) => { if (event.currentTarget === event.target) showCategoryEditor = false; }} onkeydown={(event) => closeOnBackdropKey(event, () => (showCategoryEditor = false))}>
			<section class="modal small-modal" role="dialog" aria-modal="true" tabindex="-1">
				<button class="modal-close" type="button" onclick={() => (showCategoryEditor = false)}>×</button>
				<h2>新增或更新分类</h2>
				<form method="POST" action="?/createCategory" class="modal-form">
					<label>
						分类名称
						<input name="name" placeholder="例如 美股工具" required />
					</label>
					<label>
						说明
						<input name="description" placeholder="一句话说明这个分类" />
					</label>
					<label>
						排序
						<input name="sort" type="number" value="100" />
					</label>
					<button class="primary-button">保存分类</button>
				</form>
			</section>
		</div>
	{/if}

	{#if reminderSite}
		<div class="modal-backdrop" role="button" tabindex="0" aria-label="关闭提醒备注" onclick={(event) => { if (event.currentTarget === event.target) reminderSite = null; }} onkeydown={(event) => closeOnBackdropKey(event, () => (reminderSite = null))}>
			<section class="modal reminder-modal" role="dialog" aria-modal="true" tabindex="-1">
				<button class="modal-close" type="button" onclick={() => (reminderSite = null)}>×</button>
				<p class="modal-eyebrow"><span aria-hidden="true">💡</span> 贝利提醒你哦</p>
				<h2>{reminderSite.name}</h2>
				<div class="reminder-note">
					<span class="reminder-icon" aria-hidden="true">✨</span>
					<div class="reminder-content">
						<p>{reminderText(reminderSite)}</p>
					</div>
				</div>
				{#if shouldShowReminderQr(reminderSite)}
					<div class="reminder-qr-panel">
						<img class="reminder-qr" src={reminderQr} alt="提醒二维码" />
						<p>建议先截图保存，再用微信扫一扫识别二维码。</p>
					</div>
				{/if}
					<div class="reminder-actions">
						{#if hasUrl(reminderSite.tutorialUrl) && !isReminderOnlySite(reminderSite)}
							<a
								class="secondary-button"
								href={normalizeUrl(reminderSite.tutorialUrl)}
								target={opensNewTab(reminderSite.tutorialUrl) ? '_blank' : undefined}
								rel={opensNewTab(reminderSite.tutorialUrl) ? 'noreferrer' : undefined}
								onclick={() => (reminderSite = null)}
							>
								{reminderSite.tutorialUrl?.startsWith('https://thebonusstack.com/bonuses/') ? '查看开户奖励 ↗' : '查看教程'}
							</a>
						{/if}
						{#if hasNavigableUrl(reminderSite)}
							<a class="primary-button" href={normalizeUrl(reminderTarget || reminderSite.url)} target={opensNewTab(reminderTarget || reminderSite.url) ? '_blank' : undefined} rel="noreferrer" onclick={() => (reminderSite = null)}>
								继续访问 🚀
							</a>
						{/if}
					</div>
			</section>
		</div>
	{/if}

	{#if showSiteEditor}
		<div class="modal-backdrop" role="button" tabindex="0" aria-label="关闭推荐窗口" onclick={(event) => { if (event.currentTarget === event.target) showSiteEditor = false; }} onkeydown={(event) => closeOnBackdropKey(event, () => (showSiteEditor = false))}>
			<section class="modal" role="dialog" aria-modal="true" tabindex="-1">
				<button class="modal-close" type="button" onclick={() => (showSiteEditor = false)}>×</button>
				<h2>{editor.id ? '编辑推荐' : '新增推荐'}</h2>
				<form method="POST" action={editor.id ? '?/updateSite' : '?/createSite'} class="site-editor-form">
					{#if editor.id}
						<input type="hidden" name="id" value={editor.id} />
					{/if}

					<fieldset class="form-section">
						<legend>基本信息</legend>
						<div class="field-grid">
							<label class="wide">
								链接
								<div class="url-row">
									<input name="url" bind:value={editor.url} placeholder="https://example.com" />
									<button type="button" onclick={fetchMetadata} disabled={fetchingMetadata}>
										{fetchingMetadata ? '获取中' : '自动获取'}
									</button>
								</div>
								<small class="field-hint">填好链接点「自动获取」，可自动补全名称和图标。</small>
							</label>
							<label class="wide">
								备用链接（选填）
								<input name="alt_url" bind:value={editor.altUrl} placeholder="https://... 邀请名额满了用的第二个链接" />
								<small class="field-hint">填了以后卡片会显示「链接 1 / 链接 2」两个入口。</small>
							</label>
							<label>
								名称
								<input name="name" bind:value={editor.name} required />
							</label>
							<label>
								分类
								<select name="category" bind:value={editor.category}>
									{#each categories as category}
										<option value={category.name}>{category.name}</option>
									{/each}
								</select>
							</label>
						</div>
					</fieldset>

					<fieldset class="form-section">
						<legend>说明与提醒</legend>
						<div class="field-grid">
							<label class="wide">
								提醒备注
								<input name="desc" bind:value={editor.desc} placeholder="点击前想让访客先知道的条件或风险" />
							</label>
							<label class="wide">
								教程 URL
								<input name="tutorial_url" bind:value={editor.tutorialUrl} placeholder="/rakuten-guide 或 https://..." />
							</label>
							<label class="wide toggle-row">
								<input name="reminder_qr" type="checkbox" bind:checked={editor.showReminderQr} />
								<span>
									提醒弹窗显示统一二维码
									<small>弹出提醒时，一并展示公众号二维码。</small>
								</span>
							</label>
						</div>
					</fieldset>

					<fieldset class="form-section">
						<legend>标签</legend>
						<div class="tag-editor">
							<input name="tags" type="hidden" value={editor.tags} />
							<div class="selected-tags" aria-label="已选标签">
								{#if selectedTags.length}
									{#each selectedTags as tag}
										<button type="button" class="tag-chip selected" onclick={() => toggleEditorTag(tag)}>
											{tag}
											<span aria-hidden="true">×</span>
										</button>
									{/each}
								{:else}
									<span class="tag-empty">还没有选择标签</span>
								{/if}
							</div>
							<div class="tag-add-row">
								<input bind:value={tagDraft} placeholder="输入新标签" onkeydown={addEditorTagOnKey} />
								<button type="button" onclick={addEditorTag} disabled={!tagDraft.trim()}>添加</button>
							</div>
							<details class="tag-library">
								<summary>从已有标签里挑（{tagOptions.length}）</summary>
								<div class="tag-options" aria-label="可选标签">
									{#each tagOptions as tag}
										<button type="button" class="tag-chip" class:selected={selectedTags.includes(tag)} onclick={() => toggleEditorTag(tag)}>
											{tag}
										</button>
									{/each}
								</div>
							</details>
						</div>
					</fieldset>

					<fieldset class="form-section">
						<legend>展示方式</legend>
						<div class="field-grid">
							<label>
								排序
								<input name="sort" type="number" bind:value={editor.sort} />
								<small class="field-hint">数字越小越靠前。</small>
							</label>
							<div class="checks">
								<label class="toggle-row compact">
									<input name="featured" type="checkbox" bind:checked={editor.featured} />
									<span>精选<small>首页加星标</small></span>
								</label>
								<label class="toggle-row compact">
									<input name="hidden" type="checkbox" bind:checked={editor.hidden} />
									<span>隐藏<small>只有管理模式可见</small></span>
								</label>
							</div>
							<details class="advanced-block wide" open={Boolean(editor.logo)}>
								<summary>图标设置</summary>
								<label>
									Logo URL 或 data:image
									<textarea name="logo" bind:value={editor.logo} rows="3"></textarea>
									<small class="field-hint">留空时自动用站点 favicon。</small>
								</label>
							</details>
						</div>
					</fieldset>

					<div class="form-actions">
						<button type="button" class="secondary-button" onclick={() => (showSiteEditor = false)}>取消</button>
						<button class="primary-button">{editor.id ? '保存修改' : '新增推荐'}</button>
					</div>
				</form>
			</section>
		</div>
	{/if}
</main>

<style>
	.shell {
		min-height: 100vh;
		overflow-x: hidden;
		padding: 18px;
	}

	.topbar {
		margin: 0 auto;
		display: flex;
		max-width: 1180px;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		border-bottom: 1px solid rgba(15, 23, 42, 0.08);
		padding: 6px 0 18px;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 14px;
	}

	.brand-mark {
		position: relative;
		display: flex;
		height: 48px;
		width: 48px;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 12px;
		background: #111827;
		color: #ffffff;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
		font-size: 14px;
		font-weight: 850;
		letter-spacing: 0;
	}

	.brand-mark::after {
		position: absolute;
		right: 10px;
		bottom: 10px;
		height: 6px;
		width: 6px;
		border-radius: 999px;
		background: #22c55e;
		content: '';
	}

	.brand-mark span {
		display: none;
	}

	.brand-mark::before {
		content: 'ref';
	}

	.brand strong,
	.brand small {
		display: block;
	}

	.brand strong {
		font-size: 22px;
		font-weight: 850;
		letter-spacing: 0;
	}

	.brand small {
		margin-top: 3px;
		color: #64748b;
		font-size: 13px;
		font-weight: 650;
	}

	.nav-wrap {
		position: relative;
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.nav-toggle {
		order: 3;
		display: none;
	}

	.alt-links {
		position: relative;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 10px;
	}

	.alt-links a {
		border: 1px solid rgba(37, 99, 235, 0.22);
		border-radius: 999px;
		background: rgba(37, 99, 235, 0.06);
		color: #1d4ed8;
		padding: 5px 12px;
		font-size: 12px;
		font-weight: 750;
		text-decoration: none;
	}

	.alt-links a:hover {
		border-color: rgba(37, 99, 235, 0.45);
		background: rgba(37, 99, 235, 0.12);
	}

	:global(body.dark) .alt-links a {
		border-color: rgba(96, 165, 250, 0.28);
		background: rgba(37, 99, 235, 0.18);
		color: #bfdbfe;
	}

	.visually-hidden {
		position: absolute;
		height: 1px;
		width: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	.nav-actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.nav-actions a,
	.nav-button {
		border: 1px solid rgba(15, 23, 42, 0.1);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.7);
		color: #334155;
		padding: 9px 12px;
		font-size: 14px;
	}

	.nav-actions form {
		margin: 0;
	}

	.nav-button.active {
		border-color: #111827;
		background: #111827;
		color: #ffffff;
	}

	.user-entry {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		white-space: nowrap;
	}

	.account-link {
		text-decoration: none;
	}

	.mobile-label {
		display: none;
	}

	.hero {
		margin: 28px auto 0;
		display: grid;
		max-width: 1180px;
		grid-template-columns: minmax(0, 1fr) 380px;
		gap: 28px;
		align-items: end;
		border-radius: 8px;
		background:
			linear-gradient(135deg, rgba(17, 24, 39, 0.98), rgba(30, 41, 59, 0.95) 55%, rgba(20, 83, 45, 0.88)),
			#111827;
		padding: 42px;
		color: #ffffff;
		box-shadow: 0 24px 80px rgba(15, 23, 42, 0.18);
	}

	.eyebrow {
		margin: 0 0 14px;
		color: #99f6e4;
		font-size: 13px;
		font-weight: 700;
		text-transform: uppercase;
	}

	.hero h1 {
		margin: 0;
		max-width: 760px;
		font-size: clamp(36px, 7vw, 72px);
		line-height: 1.04;
	}

	.lead {
		margin: 22px 0 0;
		max-width: 680px;
		color: #cbd5e1;
		font-size: 17px;
		line-height: 1.8;
	}

	.search-panel {
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.11);
		padding: 18px;
		backdrop-filter: blur(18px);
	}

	.search-panel label {
		display: block;
		margin-bottom: 10px;
		color: #dbeafe;
		font-size: 13px;
		font-weight: 700;
	}

	.hero-search-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 42px;
		gap: 8px;
	}

	.hero-search-row input,
	.hero-search-row button {
		min-height: 46px;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.94);
		color: #111827;
		font: inherit;
	}

	.hero-search-row input {
		width: 100%;
		padding: 0 14px;
		outline: none;
	}

	.hero-search-row button {
		font-size: 22px;
	}

	.results-tools {
		display: flex;
		align-items: center;
		gap: 14px;
	}

	/* 搜索框在桌面端留在 hero 里，窄屏才移到结果行 */
	.results-tools .search-row {
		display: none;
	}

	.search-row {
		position: relative;
		display: flex;
		align-items: center;
		width: 300px;
	}

	.search-row input {
		width: 100%;
		min-height: 40px;
		border: 1px solid rgba(15, 23, 42, 0.12);
		border-radius: 999px;
		background: #ffffff;
		color: #111827;
		padding: 0 38px 0 16px;
		font: inherit;
		font-size: 14px;
		outline: none;
		transition: border-color 0.18s ease, box-shadow 0.18s ease;
	}

	.search-row input::placeholder {
		color: #94a3b8;
	}

	.search-row input:focus {
		border-color: rgba(37, 99, 235, 0.45);
		box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
	}

	.search-row button {
		position: absolute;
		right: 6px;
		display: flex;
		height: 26px;
		width: 26px;
		align-items: center;
		justify-content: center;
		border: 0;
		border-radius: 999px;
		background: #eef2f7;
		color: #475569;
		padding: 0;
		font-size: 17px;
		line-height: 1;
	}

	.search-row button:hover {
		background: #e2e8f0;
		color: #111827;
	}

	.quick-stats {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}

	.quick-stats span {
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.12);
		padding: 6px 10px;
		color: #dbeafe;
		font-size: 12px;
	}

	.form-message {
		margin: 12px 0 0;
		border-radius: 8px;
		padding: 9px 10px;
		font-size: 13px;
	}

	.form-message.error {
		background: rgba(254, 226, 226, 0.94);
		color: #991b1b;
	}

	.form-message.success {
		background: rgba(220, 252, 231, 0.94);
		color: #166534;
	}

	.mobile-featured-marquee {
		display: none;
	}

	.featured-marquee {
		margin: 16px auto 0;
		width: min(100%, 1180px);
		max-width: 1180px;
		overflow: hidden;
		padding: 2px 0 4px;
		mask-image: linear-gradient(to right, transparent, #000 5%, #000 95%, transparent);
	}

	.marquee-track {
		display: flex;
		align-items: stretch;
		width: max-content;
		gap: 10px;
		animation: featured-scroll 34s linear infinite;
	}

	.featured-marquee:hover .marquee-track {
		animation-play-state: paused;
	}

	.featured-link {
		display: flex;
		flex: 0 0 220px;
		height: 86px;
		flex-direction: column;
		justify-content: center;
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.74);
		padding: 14px;
		box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
		transition:
			transform 160ms ease,
			border-color 160ms ease,
			box-shadow 160ms ease;
	}

	.featured-link:hover {
		border-color: rgba(15, 23, 42, 0.18);
		box-shadow: 0 16px 36px rgba(15, 23, 42, 0.1);
		transform: translateY(-2px);
	}

	.featured-link span,
	.featured-link small {
		display: block;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.featured-link span {
		font-weight: 750;
	}

	.featured-link small {
		margin-top: 6px;
		color: #64748b;
		font-size: 12px;
	}

	@keyframes featured-scroll {
		from {
			transform: translateX(0);
		}

		to {
			transform: translateX(calc(-50% - 5px));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.marquee-track {
			animation: none;
		}

		.featured-marquee {
			overflow-x: auto;
			mask-image: none;
			scrollbar-width: none;
		}
	}

	.content {
		margin: 18px auto 0;
		display: grid;
		width: min(100%, 1180px);
		max-width: 1180px;
		grid-template-columns: 260px minmax(0, 1fr);
		gap: 18px;
		align-items: start;
		min-width: 0;
	}

	.category-rail {
		display: grid;
		gap: 8px;
		min-width: 0;
	}

	.activity-strip,
	.category-list {
		display: grid;
		gap: 8px;
		min-width: 0;
	}

	.sticky-category-panel {
		position: sticky;
		top: 18px;
		display: grid;
		gap: 8px;
		min-width: 0;
	}

	.category-rail button {
		display: flex;
		min-height: 58px;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.7);
		color: #334155;
		padding: 10px 12px;
		text-align: left;
	}

	.cashback-boost {
		display: grid;
		gap: 12px;
		border: 1px solid rgba(245, 158, 11, 0.36);
		border-radius: 8px;
		background:
			linear-gradient(135deg, rgba(255, 251, 235, 0.96), rgba(255, 255, 255, 0.88) 62%),
			#ffffff;
		padding: 14px;
		box-shadow: 0 14px 36px rgba(245, 158, 11, 0.12);
	}

	.cashback-boost-head {
		display: grid;
		gap: 7px;
	}

	.cashback-boost-head span {
		width: max-content;
		border-radius: 999px;
		background: #f59e0b;
		color: #ffffff;
		padding: 4px 8px;
		font-size: 12px;
		font-weight: 850;
		line-height: 1;
	}

	.cashback-boost-head strong {
		display: grid;
		gap: 2px;
		color: #111827;
		font-size: 16px;
		line-height: 1.2;
	}

	.cashback-boost-head strong em {
		color: #b45309;
		font-size: 31px;
		font-style: normal;
		font-weight: 950;
		line-height: 1;
	}

	.cashback-boost p {
		margin: 0;
		color: #64748b;
		font-size: 12px;
		line-height: 1.55;
	}

	.cashback-boost-links {
		display: grid;
		gap: 8px;
	}

	.cashback-boost-links a {
		display: flex;
		min-height: 42px;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		border: 1px solid rgba(245, 158, 11, 0.48);
		border-radius: 8px;
		background: linear-gradient(135deg, #fff7ed, #ffffff 70%);
		color: #111827;
		padding: 9px 10px;
		text-decoration: none;
		box-shadow: 0 10px 22px rgba(180, 83, 9, 0.08);
		transition:
			transform 160ms ease,
			border-color 160ms ease,
			background 160ms ease,
			box-shadow 160ms ease;
	}

	.cashback-boost-links a:hover {
		border-color: rgba(245, 158, 11, 0.58);
		background: linear-gradient(135deg, #ffffff, #fffbeb);
		transform: translateY(-1px);
		box-shadow: 0 14px 30px rgba(180, 83, 9, 0.14);
	}

	.cashback-boost-links a:nth-child(2) {
		border-color: rgba(180, 83, 9, 0.26);
		background: linear-gradient(135deg, #fffbeb, #ffffff 72%);
		box-shadow: 0 10px 22px rgba(180, 83, 9, 0.06);
	}

	.cashback-boost-links a:nth-child(2):hover {
		border-color: rgba(180, 83, 9, 0.4);
		background: linear-gradient(135deg, #fef3c7, #ffffff 74%);
		box-shadow: 0 14px 30px rgba(180, 83, 9, 0.1);
	}

	.cashback-boost-links a:focus-visible {
		outline: 3px solid rgba(245, 158, 11, 0.32);
		outline-offset: 2px;
	}

	.cashback-boost-links span,
	.cashback-boost-links small {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.cashback-boost-links span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 14px;
		font-weight: 850;
	}

	.cashback-boost-links span::after {
		color: #d97706;
		content: '→';
		font-size: 13px;
		font-weight: 900;
	}

	.cashback-boost-links small {
		flex: 0 0 auto;
		border-radius: 999px;
		background: #fffbeb;
		padding: 4px 7px;
		color: #92400e;
		font-size: 11px;
		font-weight: 800;
	}

	.cashback-boost-links a:nth-child(2) small {
		background: #fef3c7;
		color: #92400e;
	}

	.add-category-button {
		justify-content: center;
		border-style: dashed;
		color: #2563eb;
	}

	.category-label {
		display: block;
		min-width: 0;
	}

	.category-label strong,
	.category-label small {
		display: block;
	}

	.category-label strong {
		font-size: 14px;
		line-height: 1.25;
	}

	.category-label small {
		margin-top: 3px;
		overflow: hidden;
		color: #64748b;
		font-size: 11px;
		line-height: 1.25;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.category-rail button.active {
		border-color: #111827;
		background: #111827;
		color: #ffffff;
		box-shadow: 0 10px 24px rgba(15, 23, 42, 0.14);
	}

	.category-rail button > span:last-child {
		color: inherit;
		font-size: 12px;
		opacity: 0.68;
	}

	.category-rail button.active .category-label small {
		color: rgba(255, 255, 255, 0.68);
	}

	.wechat-card {
		display: grid;
		grid-template-columns: 76px minmax(0, 1fr);
		align-items: center;
		gap: 14px;
		margin-top: 8px;
		border: 1px solid rgba(37, 99, 235, 0.12);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.68);
		padding: 14px;
		box-shadow: 0 10px 28px rgba(15, 23, 42, 0.04);
	}

	.wechat-qr {
		position: relative;
		display: block;
		height: 76px;
		width: 76px;
		border-radius: 8px;
		background:
			linear-gradient(90deg, #111827 8px, transparent 8px 15px) 11px 11px / 22px 22px,
			linear-gradient(#111827 8px, transparent 8px 15px) 11px 11px / 22px 22px,
			linear-gradient(90deg, transparent 51px, #111827 51px 59px, transparent 59px) 0 0 / 76px 76px,
			linear-gradient(transparent 51px, #111827 51px 59px, transparent 59px) 0 0 / 76px 76px,
			#ffffff;
		box-shadow:
			inset 0 0 0 7px #ffffff,
			inset 0 0 0 7px rgba(15, 23, 42, 0.1);
		overflow: hidden;
	}

	.wechat-qr img {
		display: block;
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	.wechat-qr span {
		position: absolute;
		height: 20px;
		width: 20px;
		border: 5px solid #111827;
		border-radius: 4px;
	}

	.wechat-qr span:nth-child(1) {
		top: 11px;
		left: 11px;
	}

	.wechat-qr span:nth-child(2) {
		top: 11px;
		right: 11px;
	}

	.wechat-qr span:nth-child(3) {
		bottom: 11px;
		left: 11px;
	}

	.wechat-qr small {
		position: absolute;
		right: 9px;
		bottom: 9px;
		color: #2563eb;
		font-size: 10px;
		font-weight: 900;
		letter-spacing: 0;
	}

	.wechat-card p,
	.wechat-card h3,
	.wechat-card span {
		margin: 0;
	}

	.wechat-card p {
		color: #2563eb;
		font-size: 12px;
		font-weight: 850;
	}

	.wechat-card h3 {
		margin-top: 4px;
		color: #111827;
		font-size: 24px;
		line-height: 1.1;
	}

	.wechat-card span {
		display: block;
		margin-top: 7px;
		color: #64748b;
		font-size: 13px;
		line-height: 1.45;
	}

	.creator-card {
		position: relative;
		overflow: hidden;
		border: 1px solid rgba(20, 184, 166, 0.18);
		border-radius: 8px;
		background:
			linear-gradient(135deg, rgba(240, 253, 250, 0.88), rgba(255, 255, 255, 0.94) 48%, rgba(255, 251, 235, 0.76)),
			#ffffff;
		box-shadow: 0 14px 34px rgba(15, 23, 42, 0.05);
	}

	.creator-card::after {
		content: '';
		position: absolute;
		right: -42px;
		top: -58px;
		width: 148px;
		height: 148px;
		border: 1px solid rgba(20, 184, 166, 0.14);
		border-radius: 999px;
		background: rgba(20, 184, 166, 0.06);
	}

	.creator-card > * {
		position: relative;
		z-index: 1;
	}

	.creator-card span {
		display: inline-flex;
		width: fit-content;
		border-radius: 999px;
		background: rgba(20, 184, 166, 0.12);
		color: #0f766e;
		padding: 5px 9px;
		font-size: 12px;
		font-weight: 800;
		line-height: 1;
	}

	.creator-card h3 {
		margin: 10px 0 0;
		color: #111827;
		font-size: 20px;
		line-height: 1.2;
	}

	.creator-card p {
		margin: 10px 0 0;
		color: #475569;
		font-size: 14px;
		line-height: 1.6;
	}

	.creator-card a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 8px;
		text-decoration: none;
		font-weight: 800;
	}

	.creator-card-side {
		padding: 14px;
	}

	.creator-card-side a {
		margin-top: 12px;
		width: 100%;
		background: #111827;
		color: #ffffff;
		padding: 10px 12px;
		font-size: 13px;
	}

	.creator-card-footer {
		display: none;
		margin: 24px auto 0;
		max-width: 1180px;
		padding: 18px;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}

	.creator-card-footer h3 {
		font-size: 18px;
	}

	.creator-card-footer a {
		flex: 0 0 auto;
		background: #111827;
		color: #ffffff;
		padding: 12px 16px;
		font-size: 13px;
	}

	.results {
		min-width: 0;
	}

	.results-head {
		display: flex;
		align-items: end;
		justify-content: space-between;
		gap: 18px;
		margin-bottom: 12px;
	}

	.results-head p,
	.results-head h2 {
		margin: 0;
	}

	.results-head p {
		color: #64748b;
		font-size: 13px;
		font-weight: 700;
	}

	.results-head h2 {
		margin-top: 3px;
		font-size: 26px;
	}

	.results-tools > span,
	.empty {
		flex: 0 0 auto;
		color: #64748b;
		font-size: 14px;
	}

	.site-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 12px;
	}

	.site-card {
		position: relative;
		display: grid;
		grid-template-columns: 54px minmax(0, 1fr);
		gap: 14px;
		min-height: 140px;
		border: 1px solid rgba(15, 23, 42, 0.08);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.82);
		padding: 16px;
		box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
		transition:
			transform 160ms ease,
			border-color 160ms ease,
			box-shadow 160ms ease;
	}

	.site-card.featured {
		border-color: rgba(245, 158, 11, 0.34);
		background:
			linear-gradient(135deg, rgba(255, 251, 235, 0.92), rgba(255, 255, 255, 0.88) 42%),
			rgba(255, 255, 255, 0.82);
	}

	.creator-site-card {
		border-color: rgba(20, 184, 166, 0.2);
		background:
			linear-gradient(135deg, rgba(240, 253, 250, 0.92), rgba(255, 255, 255, 0.88) 46%, rgba(255, 251, 235, 0.58)),
			rgba(255, 255, 255, 0.84);
	}

	.creator-logo {
		background: #f8fafc;
		border: 1px solid rgba(15, 23, 42, 0.06);
	}

	.site-card.hidden {
		border-style: dashed;
		opacity: 0.68;
	}

	.site-card.editing {
		grid-template-columns: 54px minmax(0, 1fr) auto;
	}

	.featured-star {
		position: absolute;
		top: 8px;
		left: 8px;
		z-index: 4;
		display: grid;
		height: 22px;
		width: 22px;
		place-items: center;
		border: 1px solid rgba(217, 119, 6, 0.24);
		border-radius: 999px;
		background: #f59e0b;
		color: #ffffff;
		box-shadow: 0 8px 18px rgba(245, 158, 11, 0.24);
		font-size: 13px;
		line-height: 1;
	}

	.card-link {
		position: absolute;
		inset: 0;
		z-index: 2;
		border-radius: 8px;
	}

	.share-btn {
		position: absolute;
		bottom: 10px;
		right: 10px;
		z-index: 3;
		display: flex;
		align-items: center;
		gap: 5px;
		padding: 0 10px 0 8px;
		height: 32px;
		border: 1.5px solid rgba(37, 99, 235, 0.2);
		border-radius: 999px;
		background: rgba(239, 246, 255, 0.92);
		color: #3b82f6;
		font-size: 12px;
		font-weight: 600;
		cursor: pointer;
		opacity: 0;
		transform: translateY(4px) scale(0.93);
		transition:
			opacity 180ms ease,
			transform 180ms ease,
			background 160ms ease,
			color 160ms ease,
			border-color 160ms ease,
			box-shadow 160ms ease;
		backdrop-filter: blur(6px);
		white-space: nowrap;
		box-shadow: 0 2px 8px rgba(37, 99, 235, 0.1);
	}

	.share-btn span {
		line-height: 1;
	}

	.site-card:hover .share-btn {
		opacity: 1;
		transform: translateY(0) scale(1);
	}

	.share-btn:hover {
		background: rgba(37, 99, 235, 0.12);
		border-color: rgba(37, 99, 235, 0.45);
		color: #1d4ed8;
		box-shadow: 0 4px 14px rgba(37, 99, 235, 0.18);
	}

	.share-btn:active {
		transform: scale(0.95) !important;
	}

	.share-btn.copied {
		opacity: 1;
		transform: translateY(0) scale(1);
		background: rgba(16, 185, 129, 0.12);
		border-color: rgba(16, 185, 129, 0.4);
		color: #059669;
		box-shadow: 0 4px 14px rgba(16, 185, 129, 0.15);
	}

	@media (hover: none) {
		.share-btn {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.site-card:hover {
		transform: translateY(-2px);
		border-color: rgba(37, 99, 235, 0.38);
		box-shadow: 0 18px 42px rgba(15, 23, 42, 0.08);
	}

	.site-logo {
		display: grid;
		height: 54px;
		width: 54px;
		place-items: center;
		overflow: hidden;
		border-radius: 8px;
		background: #eef2ff;
		color: #3730a3;
		font-weight: 800;
	}

	.site-logo img {
		height: 100%;
		width: 100%;
		object-fit: cover;
	}

	.site-main {
		position: relative;
		z-index: 1;
		min-width: 0;
	}

	.card-actions {
		position: relative;
		z-index: 3;
		display: grid;
		align-content: start;
		gap: 8px;
	}

	.card-actions form {
		margin: 0;
	}

	.card-actions button {
		width: 64px;
		border: 1px solid #dbe3ef;
		border-radius: 8px;
		background: #ffffff;
		color: #475569;
		padding: 7px 8px;
		font-size: 12px;
		font-weight: 700;
	}

	.card-actions form button {
		border-color: #fecaca;
		background: #fef2f2;
		color: #991b1b;
	}

	.site-title-row {
		display: flex;
		align-items: start;
		justify-content: space-between;
		gap: 12px;
	}

	.site-title-row h3 {
		margin: 0;
		overflow-wrap: anywhere;
		font-size: 17px;
	}

	.site-title-row span {
		color: #94a3b8;
	}

	.site-main p {
		display: -webkit-box;
		margin: 8px 0 0;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		overflow: hidden;
		color: #64748b;
		font-size: 14px;
		line-height: 1.55;
	}

	.site-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 14px;
	}

	.site-meta span,
	.site-meta code {
		max-width: 100%;
		overflow: hidden;
		border-radius: 999px;
		background: #f1f5f9;
		color: #475569;
		padding: 5px 8px;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 12px;
	}

	.site-meta code {
		font-family: inherit;
	}

	.site-meta .warn-tag {
		background: #fef3c7;
		color: #92400e;
	}

	.site-meta .hidden-status {
		background: #e2e8f0;
		color: #475569;
	}

	.empty {
		border: 1px dashed rgba(15, 23, 42, 0.16);
		border-radius: 8px;
		background: rgba(255, 255, 255, 0.56);
		padding: 28px;
	}

	.site-notes {
		margin: 24px auto 0;
		max-width: 1180px;
		border-top: 1px solid rgba(15, 23, 42, 0.08);
		padding: 13px 0 4px;
	}

	.site-footer {
		color: #64748b;
		font-size: 12px;
	}

	.footer-main {
		display: grid;
		grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr) minmax(0, 1fr);
		gap: 32px;
		padding-bottom: 26px;
	}

	.footer-brand h2 {
		margin: 0;
		color: #0f172a;
		font-size: 15px;
		font-weight: 850;
	}

	.footer-brand p {
		margin: 10px 0 0;
		max-width: 42ch;
		color: #64748b;
		font-size: 12px;
		line-height: 1.9;
	}

	.footer-col h2 {
		margin: 0 0 14px;
		color: #94a3b8;
		font-size: 11px;
		font-weight: 750;
		letter-spacing: 0.16em;
	}

	.footer-col ul,
	.footer-products ul {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.site-footer a {
		color: #334155;
		font-size: 13px;
		font-weight: 700;
		text-decoration: none;
	}

	.site-footer a:hover {
		color: #111827;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.footer-products {
		border-top: 1px solid rgba(15, 23, 42, 0.08);
		padding: 20px 0;
	}

	.footer-products h2 {
		margin: 0 0 12px;
		color: #94a3b8;
		font-size: 11px;
		font-weight: 750;
		letter-spacing: 0.16em;
	}

	.footer-products ul {
		grid-auto-flow: column;
		justify-content: start;
		gap: 22px;
	}

	.footer-bottom {
		display: flex;
		flex-wrap: wrap;
		gap: 10px 24px;
		align-items: flex-start;
		justify-content: space-between;
		border-top: 1px solid rgba(15, 23, 42, 0.08);
		padding-top: 16px;
	}

	.footer-disclaimer {
		margin: 0;
		color: #94a3b8;
		font-size: 11px;
		line-height: 1.8;
		text-align: right;
	}

	.admin-secret-button {
		border: 0;
		background: transparent;
		color: #64748b;
		font: inherit;
		font-weight: 650;
		line-height: 1.4;
		padding: 0;
		cursor: pointer;
	}

	.admin-secret-button:hover,
	.admin-secret-button:focus-visible {
		color: #111827;
		text-decoration: underline;
		text-underline-offset: 3px;
		outline: none;
	}

	.admin-secret-button:focus-visible {
		border-radius: 4px;
		box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.18);
	}

	.modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 50;
		display: grid;
		place-items: center;
		background: rgba(15, 23, 42, 0.46);
		padding: 18px;
	}

	.member-login-backdrop {
		z-index: 80;
		background:
			radial-gradient(circle at 18% 18%, rgba(45, 212, 191, 0.14), transparent 28%),
			rgba(2, 6, 23, 0.72);
		backdrop-filter: blur(8px);
	}

	.member-login-modal {
		/* 覆盖通用 .modal 的 760px，贴合登录表单宽度 */
		width: min(100%, 400px) !important;
		max-width: 400px;
		max-height: min(92vh, 760px);
		overflow: auto;
		border: 1px solid rgba(148, 163, 184, 0.18) !important;
		border-radius: 20px !important;
		background:
			linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(0, 0, 0, 0.18)),
			#111827 !important;
		box-shadow: 0 30px 90px rgba(2, 6, 23, 0.5) !important;
		color: #e5e7eb;
		padding: 16px 12px 10px !important;
	}

	.member-login-modal :global(.modal-close) {
		top: 12px;
		right: 12px;
		z-index: 5;
		background: rgba(148, 163, 184, 0.12);
		color: #cbd5e1;
	}

	.member-login-modal :global(.modal-close:hover) {
		background: rgba(45, 212, 191, 0.16);
		color: #5eead4;
	}

	:global(body.dark) .member-login-modal {
		background:
			linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(0, 0, 0, 0.18)),
			#111827;
	}

	.modal {
		position: relative;
		width: min(760px, 100%);
		max-height: min(760px, calc(100vh - 36px));
		overflow: auto;
		border-radius: 8px;
		background: #ffffff;
		padding: 24px;
		box-shadow: 0 24px 80px rgba(15, 23, 42, 0.24);
	}

	.small-modal {
		width: min(460px, 100%);
	}

	.reminder-modal {
		width: min(720px, 100%);
		border: 1px solid rgba(226, 232, 240, 0.9);
		border-radius: 16px;
		padding: 32px;
		background:
			radial-gradient(circle at 16% 0%, rgba(219, 234, 254, 0.72), transparent 34%),
			#ffffff;
	}

	.modal h2,
	.modal p {
		margin: 0;
	}

	.modal .modal-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		margin: 0 0 10px;
		border-radius: 999px;
		background: #eff6ff;
		color: #2563eb;
		padding: 7px 10px;
		font-size: 13px;
		font-weight: 850;
		letter-spacing: 0;
	}

	.reminder-modal h2 {
		margin-top: 12px;
		font-size: clamp(28px, 5vw, 42px);
		line-height: 1.14;
		letter-spacing: 0;
	}

	.modal p {
		margin-top: 8px;
		color: #64748b;
		line-height: 1.7;
	}

	.reminder-note {
		display: grid;
		grid-template-columns: 38px minmax(0, 1fr);
		gap: 12px;
		margin-top: 24px;
		border: 1px solid #dbe3ef;
		border-radius: 12px;
		background: rgba(248, 250, 252, 0.9);
		color: #334155;
		padding: 18px;
		white-space: pre-wrap;
	}

	.reminder-note p {
		margin: 0;
		color: #334155;
		font-size: 18px;
		line-height: 1.75;
	}

	.reminder-content {
		min-width: 0;
	}

	.reminder-qr-panel {
		display: grid;
		justify-items: center;
		gap: 10px;
		margin-top: 18px;
		border: 1px solid #dbe3ef;
		border-radius: 16px;
		background: #ffffff;
		padding: 18px;
	}

	.reminder-qr-panel p {
		margin: 0;
		color: #64748b;
		font-size: 14px;
		font-weight: 800;
		line-height: 1.45;
		text-align: center;
	}

	.reminder-qr {
		display: block;
		width: min(280px, 78vw);
		max-height: 48vh;
		object-fit: contain;
		border-radius: 12px;
		background: #ffffff;
	}

	.reminder-icon {
		display: grid;
		height: 38px;
		width: 38px;
		place-items: center;
		border-radius: 10px;
		background: #ffffff;
		box-shadow: inset 0 0 0 1px rgba(203, 213, 225, 0.72);
		font-size: 18px;
	}

	.reminder-actions {
		display: flex;
		justify-content: flex-end;
		gap: 12px;
		margin-top: 24px;
	}

	.reminder-actions .primary-button {
		border: 1px solid rgba(15, 23, 42, 0.16);
	}

	.modal-close {
		position: absolute;
		top: 18px;
		right: 18px;
		width: 44px;
		height: 44px;
		border: 1px solid #e5e7eb;
		border-radius: 12px;
		background: #ffffff;
		color: #475569;
		font-size: 26px;
	}

	.modal-form,
	.site-editor-form {
		display: grid;
		gap: 14px;
		margin-top: 18px;
	}

	.site-editor-form {
		gap: 18px;
	}

	.form-section {
		min-width: 0;
		border: 1px solid #e6ecf5;
		border-radius: 12px;
		background: #fbfcfe;
		padding: 14px 16px 16px;
		margin: 0;
	}

	.form-section legend {
		margin-left: -4px;
		padding: 0 4px;
		color: #0f172a;
		font-size: 13px;
		font-weight: 850;
	}

	.field-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 14px;
	}

	.field-hint {
		display: block;
		margin-top: 6px;
		color: #64748b;
		font-size: 12px;
		font-weight: 600;
		line-height: 1.5;
	}

	.toggle-row {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		border: 1px solid #dbe3ef;
		border-radius: 10px;
		background: #ffffff;
		padding: 11px 12px;
		cursor: pointer;
	}

	.toggle-row input[type='checkbox'] {
		width: 18px;
		height: 18px;
		flex: 0 0 auto;
		margin: 1px 0 0;
		padding: 0;
		accent-color: #111827;
	}

	.toggle-row span {
		display: block;
		min-width: 0;
		color: #0f172a;
		font-size: 13px;
		font-weight: 750;
	}

	.toggle-row span small {
		display: block;
		margin-top: 3px;
		color: #64748b;
		font-size: 12px;
		font-weight: 600;
	}

	.tag-library,
	.advanced-block {
		border: 1px solid #dbe3ef;
		border-radius: 10px;
		background: #ffffff;
		padding: 10px 12px;
		margin-top: 10px;
	}

	.advanced-block {
		margin-top: 0;
	}

	.tag-library summary,
	.advanced-block summary {
		color: #334155;
		font-size: 13px;
		font-weight: 750;
		cursor: pointer;
	}

	.tag-library[open] summary,
	.advanced-block[open] summary {
		margin-bottom: 10px;
	}

	.form-actions {
		position: sticky;
		bottom: -24px;
		z-index: 2;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 10px;
		border-top: 1px solid #e6ecf5;
		background: #ffffff;
		padding: 14px 0 4px;
	}

	.modal label {
		color: #475569;
		font-size: 13px;
		font-weight: 700;
	}

	.modal input,
	.modal select,
	.modal textarea {
		width: 100%;
		margin-top: 6px;
		border: 1px solid #dbe3ef;
		border-radius: 8px;
		background: #ffffff;
		color: #111827;
		padding: 10px 11px;
		font: inherit;
	}

	.modal textarea {
		resize: vertical;
	}

	.wide {
		grid-column: 1 / -1;
	}

	.url-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 8px;
	}

	.url-row button,
	.primary-button,
	.secondary-button {
		border: 0;
		border-radius: 8px;
		padding: 12px 18px;
		font: inherit;
		font-weight: 800;
		text-align: center;
	}

	.primary-button {
		background: #111827;
		color: #ffffff;
		box-shadow: 0 12px 28px rgba(15, 23, 42, 0.16);
	}

	.secondary-button {
		border: 1px solid #dbe3ef;
		background: #ffffff;
		color: #475569;
	}

	.url-row button:disabled {
		opacity: 0.6;
	}

	.tag-editor {
		color: #475569;
		font-size: 13px;
		font-weight: 700;
	}

	.selected-tags,
	.tag-options {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 8px;
	}

	.selected-tags {
		min-height: 44px;
		align-items: center;
		border: 1px solid #dbe3ef;
		border-radius: 8px;
		background: #ffffff;
		padding: 8px;
	}

	.tag-empty {
		color: #94a3b8;
		font-size: 13px;
		font-weight: 650;
	}

	.tag-add-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 8px;
		margin-top: 10px;
	}

	.tag-add-row input {
		margin-top: 0;
	}

	.tag-add-row button,
	.tag-chip {
		border: 1px solid #dbe3ef;
		border-radius: 999px;
		background: #f8fafc;
		color: #475569;
		padding: 8px 12px;
		font: inherit;
		font-size: 13px;
		font-weight: 800;
	}

	.tag-add-row button {
		border-radius: 8px;
		background: #111827;
		color: #ffffff;
	}

	.tag-add-row button:disabled {
		opacity: 0.45;
	}

	.tag-chip.selected {
		border-color: rgba(37, 99, 235, 0.18);
		background: #dbeafe;
		color: #1d4ed8;
	}

	.selected-tags .tag-chip {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.selected-tags .tag-chip span {
		font-size: 16px;
		line-height: 1;
	}

	.checks {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-content: start;
		gap: 10px;
	}

	:global(body.dark) .topbar {
		border-color: rgba(226, 232, 240, 0.08);
	}

	:global(body.dark) .nav-toggle {
		border-color: rgba(226, 232, 240, 0.12);
		background: rgba(30, 41, 59, 0.72);
		color: #e2e8f0;
	}

	:global(body.dark) .search-row input {
		border-color: rgba(226, 232, 240, 0.14);
		background: rgba(30, 41, 59, 0.86);
		color: #f8fafc;
	}

	:global(body.dark) .search-row input::placeholder {
		color: #94a3b8;
	}

	:global(body.dark) .search-row button {
		background: rgba(226, 232, 240, 0.14);
		color: #e2e8f0;
	}

	:global(body.dark) .quick-stats span {
		border-color: rgba(226, 232, 240, 0.12);
		background: rgba(30, 41, 59, 0.72);
		color: #cbd5e1;
	}

	@media (max-width: 680px) {
		:global(body.dark) .nav-actions {
			border-color: rgba(226, 232, 240, 0.12);
			background: #0f172a;
			box-shadow: 0 18px 38px rgba(0, 0, 0, 0.45);
		}
	}

	:global(body.dark) .category-rail button.active {
		border-color: #f8fafc;
		background: #f8fafc;
		color: #111827;
	}

	:global(body.dark) .category-rail button.active .category-label small {
		color: rgba(17, 24, 39, 0.68);
	}

	:global(body.dark) .cashback-boost {
		border-color: rgba(245, 158, 11, 0.32);
		background:
			linear-gradient(135deg, rgba(146, 64, 14, 0.22), rgba(15, 23, 42, 0.74) 62%),
			rgba(15, 23, 42, 0.74);
		box-shadow: 0 14px 36px rgba(0, 0, 0, 0.18);
	}

	:global(body.dark) .cashback-boost-head strong {
		color: #f8fafc;
	}

	:global(body.dark) .cashback-boost p {
		color: #cbd5e1;
	}

	:global(body.dark) .cashback-boost-links a {
		border-color: rgba(226, 232, 240, 0.1);
		background: #f8fafc;
		color: #111827;
	}

	:global(body.dark) .cashback-boost-links small {
		background: rgba(15, 23, 42, 0.08);
		color: #92400e;
	}

	:global(body.dark) .brand small,
	:global(body.dark) .featured-link small,
	:global(body.dark) .results-head p,
	:global(body.dark) .results-tools > span,
	:global(body.dark) .empty,
	:global(body.dark) .site-main p {
		color: #94a3b8;
	}

	:global(body.dark) .nav-actions a,
	:global(body.dark) .nav-button,
	:global(body.dark) .featured-link,
	:global(body.dark) .category-rail button,
	:global(body.dark) .site-card,
	:global(body.dark) .empty {
		border-color: rgba(226, 232, 240, 0.1);
		background: rgba(15, 23, 42, 0.74);
		color: #e5e7eb;
	}

	:global(body.dark) .share-btn {
		background: rgba(37, 99, 235, 0.15);
		border-color: rgba(96, 165, 250, 0.25);
		color: #93c5fd;
	}

	:global(body.dark) .share-btn:hover {
		background: rgba(37, 99, 235, 0.28);
		border-color: rgba(96, 165, 250, 0.45);
		color: #bfdbfe;
		box-shadow: 0 4px 14px rgba(37, 99, 235, 0.25);
	}

	:global(body.dark) .share-btn.copied {
		background: rgba(16, 185, 129, 0.18);
		border-color: rgba(52, 211, 153, 0.4);
		color: #34d399;
	}

	:global(body.dark) .site-card.featured {
		border-color: rgba(245, 158, 11, 0.32);
		background:
			linear-gradient(135deg, rgba(146, 64, 14, 0.2), rgba(15, 23, 42, 0.78) 46%),
			rgba(15, 23, 42, 0.74);
	}

	:global(body.dark) .creator-site-card {
		border-color: rgba(45, 212, 191, 0.2);
		background:
			linear-gradient(135deg, rgba(19, 78, 74, 0.28), rgba(15, 23, 42, 0.78) 46%, rgba(30, 41, 59, 0.74)),
			rgba(15, 23, 42, 0.74);
	}

	:global(body.dark) .modal,
	:global(body.dark) .modal-close,
	:global(body.dark) .modal input,
	:global(body.dark) .modal select,
	:global(body.dark) .modal textarea,
	:global(body.dark) .card-actions button,
	:global(body.dark) .secondary-button,
	:global(body.dark) .reminder-note,
	:global(body.dark) .selected-tags,
	:global(body.dark) .tag-chip {
		border-color: rgba(226, 232, 240, 0.12);
		background: #111827;
		color: #e5e7eb;
	}

	:global(body.dark) .tag-chip.selected {
		border-color: rgba(96, 165, 250, 0.28);
		background: rgba(37, 99, 235, 0.28);
		color: #bfdbfe;
	}

	:global(body.dark) .form-section {
		border-color: rgba(226, 232, 240, 0.1);
		background: rgba(15, 23, 42, 0.55);
	}

	:global(body.dark) .form-section legend,
	:global(body.dark) .toggle-row span {
		color: #f1f5f9;
	}

	:global(body.dark) .toggle-row,
	:global(body.dark) .tag-library,
	:global(body.dark) .advanced-block {
		border-color: rgba(226, 232, 240, 0.12);
		background: #111827;
	}

	:global(body.dark) .field-hint,
	:global(body.dark) .toggle-row span small {
		color: #94a3b8;
	}

	:global(body.dark) .tag-library summary,
	:global(body.dark) .advanced-block summary {
		color: #e2e8f0;
	}

	:global(body.dark) .form-actions {
		border-top-color: rgba(226, 232, 240, 0.1);
		background: #0f172a;
	}

	:global(body.dark) .reminder-modal {
		border-color: rgba(96, 165, 250, 0.46);
		background:
			radial-gradient(circle at 16% 0%, rgba(59, 130, 246, 0.3), transparent 35%),
			linear-gradient(145deg, #172554, #0f172a 62%);
		box-shadow:
			0 0 0 1px rgba(96, 165, 250, 0.18),
			0 28px 80px rgba(0, 0, 0, 0.5);
		color: #f8fafc;
	}

	:global(body.dark) .reminder-modal h2 {
		color: #f8fafc;
	}

	:global(body.dark) .modal .modal-eyebrow,
	:global(body.dark) .reminder-icon {
		border-color: rgba(147, 197, 253, 0.22);
		background: rgba(37, 99, 235, 0.24);
		color: #dbeafe;
	}

	:global(body.dark) .reminder-modal .modal-close {
		border-color: rgba(147, 197, 253, 0.24);
		background: rgba(15, 23, 42, 0.54);
		color: #dbeafe;
	}

	:global(body.dark) .reminder-note {
		border-color: rgba(147, 197, 253, 0.18);
		background: rgba(15, 23, 42, 0.36);
	}

	:global(body.dark) .reminder-note p {
		color: #f1f5f9;
	}

	:global(body.dark) .reminder-actions .primary-button {
		border-color: rgba(147, 197, 253, 0.34);
		background: rgba(15, 23, 42, 0.3);
		box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.04);
		color: #f8fafc;
	}

	:global(body.dark) .reminder-qr-panel,
	:global(body.dark) .reminder-qr {
		border-color: rgba(96, 165, 250, 0.22);
		background: #ffffff;
	}

	:global(body.dark) .reminder-qr-panel p {
		color: #475569;
	}

	:global(body.dark) .site-logo {
		background: #1e293b;
		color: #bfdbfe;
	}

	:global(body.dark) .wechat-card {
		border-color: rgba(226, 232, 240, 0.1);
		background: rgba(15, 23, 42, 0.62);
	}

	:global(body.dark) .creator-card {
		border-color: rgba(45, 212, 191, 0.18);
		background:
			linear-gradient(135deg, rgba(19, 78, 74, 0.54), rgba(15, 23, 42, 0.86) 48%, rgba(69, 26, 3, 0.28)),
			#111827;
		box-shadow: 0 14px 34px rgba(0, 0, 0, 0.18);
	}

	:global(body.dark) .creator-card::after {
		border-color: rgba(45, 212, 191, 0.18);
		background: rgba(45, 212, 191, 0.08);
	}

	:global(body.dark) .creator-card span {
		background: rgba(45, 212, 191, 0.14);
		color: #99f6e4;
	}

	:global(body.dark) .creator-card h3 {
		color: #f8fafc;
	}

	:global(body.dark) .creator-card p {
		color: #cbd5e1;
	}

	:global(body.dark) .creator-card-side a {
		background: #2dd4bf;
		color: #042f2e;
		box-shadow: 0 10px 22px rgba(45, 212, 191, 0.18);
	}

	:global(body.dark) .wechat-qr {
		background:
			linear-gradient(90deg, #111827 7px, transparent 7px 13px) 9px 9px / 18px 18px,
			linear-gradient(#111827 7px, transparent 7px 13px) 9px 9px / 18px 18px,
			linear-gradient(90deg, transparent 38px, #111827 38px 45px, transparent 45px) 0 0 / 58px 58px,
			linear-gradient(transparent 38px, #111827 38px 45px, transparent 45px) 0 0 / 58px 58px,
			#e5e7eb;
		box-shadow:
			inset 0 0 0 6px #e5e7eb,
			inset 0 0 0 7px rgba(226, 232, 240, 0.18);
	}

	:global(body.dark) .wechat-card h3,
	:global(body.dark) .site-footer a:hover {
		color: #e5e7eb;
	}

	:global(body.dark) .wechat-card span,
	:global(body.dark) .site-footer {
		color: #94a3b8;
	}

	:global(body.dark) .site-notes {
		border-color: rgba(226, 232, 240, 0.1);
	}

	:global(body.dark) .footer-brand h2 {
		color: #f1f5f9;
	}

	:global(body.dark) .site-footer a {
		color: #cbd5e1;
	}

	:global(body.dark) .footer-brand p,
	:global(body.dark) .footer-col h2,
	:global(body.dark) .footer-products h2,
	:global(body.dark) .footer-disclaimer {
		color: #94a3b8;
	}

	:global(body.dark) .footer-products,
	:global(body.dark) .footer-bottom {
		border-top-color: rgba(226, 232, 240, 0.1);
	}

	:global(body.dark) .site-meta span,
	:global(body.dark) .site-meta code {
		background: #1e293b;
		color: #cbd5e1;
	}

	:global(body.dark) .category-label small {
		color: #94a3b8;
	}

	:global(body.dark) .site-meta .warn-tag {
		background: rgba(245, 158, 11, 0.18);
		color: #fcd34d;
	}

	:global(body.dark) .site-meta .hidden-status {
		background: rgba(148, 163, 184, 0.18);
		color: #cbd5e1;
	}

	@media (max-width: 980px) {
		.hero {
			grid-template-columns: minmax(0, 1fr);
			gap: 20px;
			padding: 28px;
		}

		.content {
			grid-template-columns: 1fr;
		}

		.category-rail {
			position: static;
			display: grid;
			gap: 12px;
		}

		.sticky-category-panel {
			position: static;
			display: grid;
			gap: 12px;
		}

		.activity-strip,
		.category-list {
			display: flex;
			width: 100%;
			max-width: 100%;
			min-width: 0;
			overflow-x: auto;
			padding-bottom: 2px;
			overscroll-behavior-x: contain;
			scrollbar-width: none;
		}

		.activity-strip {
			display: block;
			overflow: visible;
			padding-bottom: 0;
		}

		.activity-strip::-webkit-scrollbar,
		.category-list::-webkit-scrollbar {
			display: none;
		}

		.category-list button {
			flex: 0 0 auto;
			min-height: 44px;
			gap: 8px;
			padding: 9px 12px;
			white-space: nowrap;
		}

		.category-list .category-label strong {
			font-size: 14px;
			line-height: 1;
			white-space: nowrap;
		}

		.category-list .category-label small {
			display: none;
		}

		.category-list button > span:last-child {
			display: inline-grid;
			min-width: 22px;
			height: 22px;
			place-items: center;
			border-radius: 999px;
			background: rgba(15, 23, 42, 0.06);
			padding: 0 6px;
			font-size: 11px;
			opacity: 1;
		}

		.category-list button.active > span:last-child {
			background: rgba(255, 255, 255, 0.14);
		}

		.cashback-boost {
			width: 100%;
			align-self: stretch;
			box-sizing: border-box;
		}

		.cashback-boost-links {
			grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		}

		.wechat-card {
			display: none;
		}

		.creator-card-side {
			display: none;
		}

		.creator-card-footer {
			display: flex;
		}
	}

	@media (max-width: 680px) {
		.shell {
			padding: 12px;
		}

		.activity-strip {
			display: none;
		}

		.topbar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 10px;
			padding-bottom: 14px;
		}

		.brand {
			min-width: 0;
			gap: 10px;
		}

		.brand-mark {
			height: 40px;
			width: 40px;
			border-radius: 10px;
			font-size: 12px;
		}

		.brand strong {
			font-size: 18px;
			line-height: 1.18;
		}

		.brand small {
			font-size: 12px;
		}

		.nav-wrap {
			position: relative;
			flex: 0 0 auto;
		}

		.nav-toggle {
			display: inline-flex;
			height: 38px;
			width: 38px;
			align-items: center;
			justify-content: center;
			border: 1px solid rgba(15, 23, 42, 0.1);
			border-radius: 10px;
			background: rgba(255, 255, 255, 0.7);
			color: #334155;
			padding: 0;
			font-size: 16px;
			line-height: 1;
		}

		.nav-actions {
			position: absolute;
			top: calc(100% + 8px);
			right: 0;
			z-index: 60;
			display: none;
			width: max-content;
			min-width: 150px;
			flex-direction: column;
			align-items: stretch;
			border: 1px solid rgba(15, 23, 42, 0.1);
			border-radius: 12px;
			background: #ffffff;
			box-shadow: 0 18px 38px rgba(15, 23, 42, 0.16);
			padding: 8px;
		}

		.nav-actions.open {
			display: flex;
		}

		.nav-actions form {
			display: flex;
		}

		.nav-actions form .nav-button {
			width: 100%;
		}

		.nav-actions a,
		.nav-actions .nav-button {
			flex: 0 0 auto;
			min-height: 36px;
			display: flex;
			align-items: center;
			justify-content: flex-start;
			border-color: transparent;
			background: transparent;
			padding: 8px 10px;
			border-radius: 8px;
			font-size: 14px;
			text-align: left;
			white-space: nowrap;
		}

		.nav-actions .nav-button.active {
			border-color: #111827;
			background: #111827;
			color: #ffffff;
		}

		.desktop-label {
			display: none;
		}

		.mobile-label {
			display: inline;
		}

		.hero {
			display: none;
		}

		.footer-main {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 22px 16px;
			padding-bottom: 20px;
		}

		.footer-brand {
			grid-column: 1 / -1;
		}

		.footer-products ul {
			grid-auto-flow: row;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 12px 16px;
		}

		.footer-disclaimer {
			max-width: none;
			text-align: left;
		}

		.results-tools {
			width: 100%;
			gap: 10px;
		}

		.results-tools .search-row {
			display: flex;
			flex: 1 1 auto;
			width: auto;
		}

		.search-row input {
			min-height: 38px;
			padding: 0 34px 0 14px;
			font-size: 13px;
		}

		.site-meta code {
			display: none;
		}

		.results-head p {
			display: none;
		}

		.results-head {
			justify-content: flex-end;
			margin-top: -2px;
			margin-bottom: 10px;
		}

		.results-head > div:first-child {
			display: none;
		}

		.mobile-featured-marquee {
			display: block;
			overflow: hidden;
			margin: 12px 0 0;
			mask-image: linear-gradient(to right, transparent, #000 4%, #000 88%, transparent);
		}

		.shell > .featured-marquee {
			display: none;
		}

		.mobile-featured-marquee .marquee-track {
			gap: 8px;
			animation-duration: 38s;
		}

		.mobile-featured-marquee .featured-link {
			flex-basis: 160px;
			height: 58px;
			padding: 10px;
			background: rgba(255, 255, 255, 0.94);
			box-shadow: none;
		}

		.mobile-featured-marquee .featured-link span {
			color: #111827;
			font-size: 13px;
			font-weight: 800;
		}

		.mobile-featured-marquee .featured-link small {
			margin-top: 4px;
			color: #475569;
			font-size: 11px;
		}

		:global(body.dark) .mobile-featured-marquee .featured-link {
			border-color: rgba(226, 232, 240, 0.18);
			background: rgba(248, 250, 252, 0.96);
		}

		:global(body.dark) .mobile-featured-marquee .featured-link span {
			color: #111827;
		}

		:global(body.dark) .mobile-featured-marquee .featured-link small {
			color: #475569;
		}

		.quick-stats {
			gap: 6px;
			margin-top: 8px;
		}

		.quick-stats span {
			padding: 5px 8px;
			font-size: 11px;
		}

		.quick-stats span:nth-child(n + 3) {
			display: none;
		}

		.site-grid {
			grid-template-columns: 1fr;
		}

		.creator-card p {
			font-size: 13px;
			line-height: 1.55;
		}

		.creator-card-footer {
			display: grid;
			margin-top: 18px;
			padding: 16px;
		}

		.creator-card-footer h3 {
			font-size: 17px;
		}

		.creator-card-footer a {
			width: 100%;
		}

		.featured-link {
			flex-basis: 210px;
			height: 86px;
		}

		.site-card {
			min-height: 0;
		}

		.site-card.editing,
		.site-editor-form {
			grid-template-columns: 1fr;
		}

		.field-grid,
		.checks {
			grid-template-columns: 1fr;
		}

		.form-section {
			padding: 12px 12px 14px;
		}

		.form-actions {
			grid-template-columns: 1fr;
		}

		.modal-backdrop {
			padding: 12px;
		}

		.reminder-modal {
			max-height: calc(100vh - 24px);
			overflow-y: auto;
			border-radius: 14px;
			padding: 24px 18px 18px;
		}

		.reminder-modal h2 {
			margin-top: 10px;
			font-size: 34px;
		}

		.reminder-note {
			grid-template-columns: 32px minmax(0, 1fr);
			gap: 10px;
			margin-top: 18px;
			padding: 14px;
		}

		.reminder-note p {
			font-size: 16px;
			line-height: 1.65;
		}

		.reminder-icon {
			width: 32px;
			height: 32px;
			border-radius: 9px;
		}

		.reminder-qr-panel {
			margin-top: 14px;
			padding: 12px;
		}

		.reminder-qr {
			width: min(330px, 82vw);
			max-height: 44vh;
		}

		.reminder-actions {
			position: sticky;
			bottom: 0;
			display: grid;
			grid-template-columns: 1fr;
			gap: 10px;
			margin-top: 16px;
			padding-top: 12px;
			background: linear-gradient(to bottom, rgba(255, 255, 255, 0), #ffffff 32%);
		}

		:global(body.dark) .reminder-actions {
			background: linear-gradient(to bottom, rgba(15, 23, 42, 0), #0f172a 32%);
		}

		.reminder-actions .primary-button,
		.reminder-actions .secondary-button {
			justify-content: center;
			width: 100%;
		}

		.card-actions {
			display: flex;
		}
	}
</style>
