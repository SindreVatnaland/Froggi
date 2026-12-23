import 'reflect-metadata';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import fs from 'fs';
import path from 'path';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { froggiMcpServer, LONG_ANSWERS, MCP_INSTRUCTIONS, mcpInstructions, MCP_TEXT_LIMIT } from '../../electron/services/mcp/instructions';
import { inGameHelp } from '../../electron/services/mcp/computer';
import { mcpContext } from '../../electron/services/mcp/mcpContext';

jest.mock('electron', () => ({}));

const TOOLS = path.join(__dirname, '../../electron/services/mcp/tools');

/** Every tool Froggi has, read and write, as an AI app sees them. */
const connect = async () => {
	const server = froggiMcpServer('0');
	for (const file of fs.readdirSync(TOOLS).filter((f) => f.endsWith('.js')))
		for (const [name, register] of Object.entries(require(path.join(TOOLS, file))))
			if (/^register.*Tools$/.test(name)) (register as (s: McpServer) => void)(server);
	const client = new Client({ name: 'test', version: '0' });
	const [a, b] = InMemoryTransport.createLinkedPair();
	await Promise.all([server.connect(a), client.connect(b)]);
	return client;
};
const read = async (client: Client, name: string, args = {}) => {
	const result = (await client.callTool({ name, arguments: args })) as { content: { text: string }[]; isError?: boolean };
	return { text: result.content[0].text, isError: !!result.isError };
};

describe('what an AI app is told', () => {
	it('arrives whole: Claude Code cuts tool descriptions and instructions at 4,096 characters', async () => {
		const client = await connect();
		const { tools } = await client.listTools();
		expect(tools.length).toBeGreaterThan(70);
		expect(tools.filter((t) => (t.description ?? '').length > MCP_TEXT_LIMIT).map((t) => t.name)).toEqual([]);
		expect(client.getInstructions()).toBe(MCP_INSTRUCTIONS);
		for (const computer of ['win32', 'darwin', 'linux'] as const) expect(mcpInstructions(computer).length).toBeLessThanOrEqual(MCP_TEXT_LIMIT);
	});

	it('knows the computer: only Windows can show something inside the game', async () => {
		expect(mcpInstructions('win32')).toContain('Yes: offer to make an overlay');
		expect(mcpInstructions('darwin')).toMatch(/on macOS\. [\s\S]*Not here: only Windows can do that/);
		expect(inGameHelp('win32')).toMatchObject({ supported: true, steps: expect.any(Array) });
		expect(inGameHelp('linux')).toMatchObject({ supported: false, why: expect.stringContaining('This computer runs Linux'), offerInstead: expect.any(Array) });

		const here = process.platform;
		const setOverlayInjection = jest.fn().mockResolvedValue(false);
		Object.assign(mcpContext, { overlayStore: { getOverlayById: async () => ({ id: 'o' }) }, overlayInjector: { setOverlayInjection }, froggiStore: { getAutoInjectEnabled: () => false } });
		const client = await connect();
		try {
			Object.defineProperty(process, 'platform', { value: 'darwin' });
			const no = await read(client, 'set_overlay_injection', { overlayId: 'o', enabled: true });
			expect(no.isError).toBe(true);
			expect(JSON.parse(no.text)).toMatchObject({ ok: false, supported: false });
			expect(setOverlayInjection).not.toHaveBeenCalled();
			Object.defineProperty(process, 'platform', { value: 'win32' });
			expect(JSON.parse((await read(client, 'set_overlay_injection', { overlayId: 'o', enabled: true })).text)).toMatchObject({ ok: true, inTheGameNow: false, next: expect.stringContaining('Dolphin starts'), comesBackEveryTime: false });
		} finally {
			Object.defineProperty(process, 'platform', { value: here });
		}
	});

	it('may be long: Claude Code hides an answer over 50,000 characters unless its tool allows it', async () => {
		const { tools } = await (await connect()).listTools();
		for (const { name, _meta } of tools) expect([name, _meta]).toEqual([name, expect.objectContaining(LONG_ANSWERS)]);
		expect(tools.find((t) => t.name === 'show_overlay_preview')!._meta).toHaveProperty('ui.resourceUri'); // and what a tool says itself stays
	});

	it('list_flows gives every flow in short: big ones stay small, and no address or token goes out', async () => {
		const secret = { ...DEMO_FLOWS.find((f) => f.id === 'demo-stock-lights')!, id: 'mine', aiNote: 'For the living room' };
		(secret.nodes[1].data as Record<string, unknown>).url = 'https://discord.com/api/webhooks/1/s3cret';
		(secret.nodes[1].data as Record<string, unknown>).bearerToken = 's3cret';
		mcpContext.flowService = { getFlows: () => [secret, ...DEMO_FLOWS] } as never;
		const { text } = await read(await connect(), 'list_flows');
		expect(text).not.toContain('s3cret');
		expect(text.length).toBeLessThan(10_000);
		const { flows } = JSON.parse(text);
		expect(flows[0]).toEqual({ id: 'mine', name: secret.name, enabled: false, cards: 2, when: ['You lose a stock'], and: [], then: ['POST discord.com'], aiNote: 'For the living room' });
		expect(flows.find((f: { id: string }) => f.id === 'demo-highlights')).toMatchObject({ cards: 128, when: expect.arrayContaining(['Any player punish ends']) });
	});

	it('names only tools that exist', async () => {
		const names = new Set((await (await connect()).listTools()).tools.map((t) => t.name));
		const mentioned = MCP_INSTRUCTIONS.match(/\b(?:get|list|save|show|preview|set|update|delete|restore|undo|capture|describe|explain|diagnose|submit|mark|obs)_[a-z_]+\b/g) ?? [];
		expect(mentioned.length).toBeGreaterThan(15);
		expect(mentioned.filter((name) => !names.has(name))).toEqual([]);
	});

	it('the flow guide comes from get_flow_schemas, one trigger gives only its own details', async () => {
		const client = await connect();
		const guide = await read(client, 'get_flow_schemas');
		for (const part of ['nodes:', 'Triggers', 'Conditions', 'Actions', 'Trigger keys', 'Game state', 'Scenes:']) expect(guide.text).toContain(part);
		const sequence = JSON.parse((await read(client, 'get_flow_schemas', { trigger: 'sequence' })).text);
		expect(sequence.type).toBe('sequence');
		expect(sequence.keys.map((k: { key: string }) => k.key)).toContain('damage');
		expect(sequence.strikeState).toBeUndefined();
		expect(JSON.parse((await read(client, 'get_flow_schemas', { trigger: 'strikeAction' })).text).strikeState.meanings.length).toBeGreaterThan(10);
		for (const trigger of ['nope', 'toString']) expect((await read(client, 'get_flow_schemas', { trigger })).isError).toBe(true);
	});
});
