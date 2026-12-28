function absoluteUrl(url: string, base: URL) {
	if (!url) return '';
	try {
		return new URL(url, base).toString();
	} catch {
		return '';
	}
}

function firstMatch(html: string, patterns: RegExp[]) {
	for (const pattern of patterns) {
		const match = html.match(pattern);
		if (match?.[1]) return match[1].trim();
	}
	return '';
}

function decodeHtml(value: string) {
	return value
		.replaceAll('&amp;', '&')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>');
}

/** 读取网页的标题、简介和图标。网址无效时返回 null，打不开时只给出域名 */
export async function fetchMetadata(rawUrl: string) {
	const target = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
	let parsed: URL;
	try {
		parsed = new URL(target);
	} catch {
		return null;
	}

	try {
		const response = await fetch(parsed.toString(), {
			headers: {
				'user-agent':
					'Mozilla/5.0 (compatible; ref.baily.life metadata fetcher; +https://ref.baily.life)'
			},
			redirect: 'follow',
			signal: AbortSignal.timeout(8000)
		});
		const contentType = response.headers.get('content-type') ?? '';
		if (!contentType.includes('text/html')) {
			return {
				url: response.url || parsed.toString(),
				title: parsed.hostname.replace(/^www\./, ''),
				description: '',
				icon: `${parsed.origin}/favicon.ico`
			};
		}

		const html = (await response.text()).slice(0, 220_000);
		const base = new URL(response.url || parsed.toString());
		const title = decodeHtml(
			firstMatch(html, [
				/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["'][^>]*>/i,
				/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:title["'][^>]*>/i,
				/<title[^>]*>([^<]+)<\/title>/i
			])
		);
		const description = decodeHtml(
			firstMatch(html, [
				/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i,
				/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["'][^>]*>/i,
				/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["'][^>]*>/i
			])
		);
		const iconHref = firstMatch(html, [
			/<link[^>]+rel=["'][^"']*(?:apple-touch-icon|icon|shortcut icon)[^"']*["'][^>]+href=["']([^"']+)["'][^>]*>/i,
			/<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*(?:apple-touch-icon|icon|shortcut icon)[^"']*["'][^>]*>/i
		]);

		return {
			url: base.toString(),
			title: title || base.hostname.replace(/^www\./, ''),
			description,
			icon: absoluteUrl(iconHref, base) || `${base.origin}/favicon.ico`
		};
	} catch {
		return {
			url: parsed.toString(),
			title: parsed.hostname.replace(/^www\./, ''),
			description: '',
			icon: `${parsed.origin}/favicon.ico`
		};
	}
}
