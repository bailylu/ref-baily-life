import { verifyAiKey } from '$lib/server/ai-keys';
import { findTool, toolList, ToolError } from '$lib/server/ai-tools';
import { dbFromPlatform } from '$lib/server/db';
import { json, type RequestHandler } from '@sveltejs/kit';

/**
 * 给 AI 用的 MCP 接口（Streamable HTTP，无会话）。
 * 钥匙放在 Authorization: Bearer 里，或者直接写在网址 /mcp/<钥匙> 里 ——
 * 很多 AI 客户端只能填一个网址。
 */
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

type RpcMessage = { jsonrpc?: string; id?: string | number | null; method?: string; params?: any };

const rpcError = (id: RpcMessage['id'], code: number, message: string) => ({
	jsonrpc: '2.0',
	id: id ?? null,
	error: { code, message }
});

export const POST: RequestHandler = async ({ request, params, platform }) => {
	const db = dbFromPlatform(platform);
	if (!db) return json(rpcError(null, -32603, 'D1 数据库还没有绑定。'), { status: 500 });

	const bearer = request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
	const key = await verifyAiKey(db, bearer ?? params.key ?? '');
	if (!key) {
		return json(rpcError(null, -32001, '钥匙不对或已停用，请到推荐站后台重新生成。'), { status: 401 });
	}

	const message = (await request.json().catch(() => null)) as RpcMessage | null;
	if (!message || typeof message !== 'object' || Array.isArray(message) || !message.method) {
		return json(rpcError(null, -32600, 'Invalid Request'), { status: 400 });
	}
	// 通知不需要回应
	if (message.id === undefined || message.id === null) return new Response(null, { status: 202 });

	const reply = (result: unknown) => json({ jsonrpc: '2.0', id: message.id, result });

	switch (message.method) {
		case 'initialize': {
			const wanted = message.params?.protocolVersion;
			return reply({
				protocolVersion: VERSIONS.includes(wanted) ? wanted : VERSIONS[0],
				capabilities: { tools: {} },
				serverInfo: { name: 'ref-baily-life', title: '贝利推荐', version: '1.0.0' },
				instructions:
					'管理 ref.baily.life 上的推荐链接。改动会马上出现在网站上。修改前先用 list_links 确认是哪一条；不要改写站长给的邀请链接和邀请码；改完告诉站长改了什么。'
			});
		}
		case 'ping':
			return reply({});
		case 'tools/list':
			return reply({ tools: toolList });
		case 'tools/call': {
			const tool = findTool(message.params?.name);
			if (!tool) return json(rpcError(message.id, -32602, '没有这个工具。'));
			const args = message.params?.arguments ?? {};
			try {
				const result = await tool.run({ db, actor: `ai:${key.label}` }, args);
				return reply({ content: [{ type: 'text', text: JSON.stringify(result, null, 1) }] });
			} catch (error) {
				if (!(error instanceof ToolError)) console.error('ai tool failed', tool.name, error);
				const text = error instanceof ToolError ? error.message : '操作失败，请稍后再试。';
				return reply({ content: [{ type: 'text', text }], isError: true });
			}
		}
		default:
			return json(rpcError(message.id, -32601, 'Method not found'));
	}
};

// 不提供服务器主动推送
export const GET: RequestHandler = () => new Response(null, { status: 405, headers: { allow: 'POST' } });
