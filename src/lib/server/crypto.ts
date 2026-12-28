const encoder = new TextEncoder();

function hex(buffer: ArrayBuffer) {
	return Array.from(new Uint8Array(buffer))
		.map((byte) => byte.toString(16).padStart(2, '0'))
		.join('');
}

export async function sha256(value: string) {
	return hex(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
}

async function hmac(secret: string, value: string) {
	const key = await crypto.subtle.importKey(
		'raw',
		encoder.encode(secret),
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	);
	return hex(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
}

/** 比较时不提前返回，避免从耗时猜出内容 */
export function safeEqual(a: string, b: string) {
	if (a.length !== b.length) return false;
	let diff = 0;
	for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
	return diff === 0;
}

/** 生成「内容.到期时间.签名」，用于 cookie */
export async function signToken(secret: string, payload: string, maxAgeSeconds: number) {
	const body = `${payload}.${Math.floor(Date.now() / 1000) + maxAgeSeconds}`;
	return `${body}.${await hmac(secret, body)}`;
}

/** 签名正确且没过期时返回内容，否则返回 null */
export async function readToken(secret: string, token: string | undefined) {
	const [payload, expires, signature, extra] = token?.split('.') ?? [];
	if (!payload || !expires || !signature || extra !== undefined) return null;
	if (!safeEqual(signature, await hmac(secret, `${payload}.${expires}`))) return null;
	return Number(expires) > Date.now() / 1000 ? payload : null;
}
