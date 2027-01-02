import 'reflect-metadata';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import fs from 'fs';
import path from 'path';
import { ASSISTANT_INSTRUCTIONS } from '../../frontend/src/lib/content/assistantInstructions';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { froggiMcpServer, LONG_ANSWERS, MCP_INSTRUCTIONS, mcpInstructions, MCP_TEXT_LIMIT } from '../../electron/services/mcp/instructions';
import { inGameHelp } from '../../electron/services/mcp/computer';
import type { Asker } from '../../electron/services/mcp/mcpTokens';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { gridCheck, type Box } from '../../electron/utils/overlayMeasure';

jest.mock('electron', () => ({}));

const TOOLS = path.join(__dirname, '../../electron/services/mcp/tools');

/** Every tool Froggi has, read and write, as an AI app sees them. */
const connect = async () => {
	const server = froggiMcpServer('0');
	for (const file of fs.readdirSync(TOOLS).filter((f) => f.endsWith('.js')))
		for (const [name, register] of Object.entries(require(path.join(TOOLS, file))))
			if (/^register.*Tools?$/.test(name)) (register as (s: McpServer, asker: Asker) => void)(server, { caller: 'window', askedAt: 0, attached: () => null });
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
		for (const computer of [['win32'], ['darwin'], ['linux'], ['linux', 'SteamOS'], ['linux', 'Bazzite 41 (FROM Fedora Kinoit'], ['linux', 'x'.repeat(30)]] as [NodeJS.Platform, string?][]) expect(mcpInstructions(...computer).length).toBeLessThanOrEqual(MCP_TEXT_LIMIT);
		expect(mcpInstructions('linux', 'SteamOS')).toContain('on Linux (SteamOS, read-only: install as Flatpak');
	});

	it('offers a guided start for an overlay in the menu of AI apps, and its topic is there', async () => {
		const client = await connect();
		expect((await client.listPrompts()).prompts.map(({ name }) => name)).toEqual(['design_overlay']);
		const { messages } = await client.getPrompt({ name: 'design_overlay' });
		const { text } = messages[0].content as { text: string };
		const guide = await read(client, 'explain_topic', { topicId: /explain_topic "([\w-]+)"/.exec(text)![1] });
		expect([guide.isError, /1\. What is it for/.test(guide.text)]).toEqual([false, true]);
	});

	it('finds an element by the words people say', async () => {
		const client = await connect();
		const found = async (filter: string) => (JSON.parse((await read(client, 'list_element_types', { filter })).text) as { name: string }[]).map((e) => e.name);
		expect(await found('rating change')).toEqual(expect.arrayContaining(['SlippiRankChangeRatingDifference', 'Slippi<Player>RankChangePredictedWinRatingDifference']));
		expect((await found('prediction')).every((name) => name.includes('Predicted'))).toBe(true);
		expect(await found('elo')).toEqual(await found('rating'));
		expect(await found('current player stocks')).toEqual(await found('player 1 stocks'));
	});

	it('knows the computer: only Windows can show something inside the game', async () => {
		expect(mcpInstructions('win32')).toContain('Yes: offer to make an overlay');
		expect(mcpInstructions('darwin')).toMatch(/on macOS\.[\s\S]*Not here: only Windows and Linux can/);
		expect(inGameHelp('win32')).toMatchObject({ supported: true, steps: expect.any(Array) });
		expect(inGameHelp('linux')).toMatchObject({ supported: true, limits: expect.stringContaining('Desktop Mode') });
		expect(JSON.stringify(inGameHelp('win32'))).not.toContain('Linux');
		expect(inGameHelp('darwin')).toMatchObject({ supported: false, why: expect.stringContaining('This computer runs macOS'), offerInstead: expect.any(Array) });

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
			expect(JSON.parse((await read(client, 'set_overlay_injection', { overlayId: 'o', enabled: true })).text)).toMatchObject({ ok: true, inTheGameNow: false, next: expect.stringContaining('the game starts'), comesBackEveryTime: false });
		} finally {
			Object.defineProperty(process, 'platform', { value: here });
		}
	});

	it('the Claude Desktop extension does not say that nothing leaves the computer: a wish or report does, after a yes', () => {
		const { long_description } = JSON.parse(fs.readFileSync(path.join(__dirname, '../../../mcp-extension/manifest.json'), 'utf8'));
		expect(long_description).toContain('The connection stays on your machine.');
		expect(long_description).not.toMatch(/nothing leaves/i);
	});

	it('an AI may write several names as an array: the card gets them as text', async () => {
		const saveFlow = jest.fn(async (flow) => ({ ok: true, kept: [], missing: [], flow }));
		Object.assign(mcpContext, { flowService: { changeFromAi: saveFlow, getFlow: () => undefined, draftOf: () => undefined }, secretService: { list: () => [] } });
		const position = { x: 0, y: 0 }, card = (id: string, data: object) => ({ id, kind: 'action', position, data });
		const nodes = [{ id: 't', kind: 'trigger', position, data: { type: 'gameEnd' } }, card('a', { type: 'setHighlightVideo', key: ['game', 'set'], path: '{{clips}}' }), card('b', { type: 'clearValues', keys: ['clips', 'day'] }), card('c', { type: 'list', op: 'shuffle', key: 'day' })];
		expect((await read(await connect(), 'save_flow', { flow: { name: 'Clips', enabled: false, nodes, edges: [] } })).isError).toBe(false);
		expect(saveFlow.mock.calls[0][0].nodes.map((n: { data: object }) => n.data)).toEqual([{ type: 'gameEnd' }, { type: 'setHighlightVideo', key: 'game, set', path: '{{clips}}' }, { type: 'clearValues', keys: 'clips, day' }, { type: 'list', op: 'shuffle', key: 'day' }]);
	});

	const names = async (client: Client) => (await client.listTools()).tools.map((t) => t.name);
	const handedOut = async (write: boolean, caller = 'window', may: (ability: string) => boolean = () => true) => {
		const { McpServerService } = require('../../electron/services/mcp/mcpServerService');
		const froggiStore = { getFroggiConfig: () => ({}), getMcpReadEnabled: () => true, getMcpWriteEnabled: () => write };
		const client = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
		await Promise.all([McpServerService.prototype.buildMcpServer.call({ froggiStore }, { caller, askedAt: 0, attached: () => null, chat: caller === 'app' ? undefined : { ai: 'claude', may } }).connect(a), client.connect(b)]);
		return names(client);
	};

	it('gets every tool, and with only "Read & explain" none that changes or sends something', async () => {
		expect((await handedOut(true)).sort()).toEqual((await names(await connect())).sort());
		const readOnly = await handedOut(false);
		for (const name of ['submit_feature_request', 'submit_crash_report', 'correct_startgg_result', 'save_flow', 'delete_overlay']) expect(readOnly).not.toContain(name);
	});

	it('on a phone it has the same ones, but not the list of programs that are open on the computer', async () => {
		const window = await handedOut(true), phone = await handedOut(true, 'phone');
		expect(phone.filter((name) => !window.includes(name))).toEqual([]);
		expect(window.filter((name) => !phone.includes(name)).sort()).toEqual(['list_open_programs', 'set_game_program']);
		expect(phone).toEqual(expect.arrayContaining(['create_overlay', 'save_flow', 'search_web', 'look_at_link', 'remember', 'list_chats', 'get_attached_file']));
		expect((await handedOut(true, 'app')).filter((name) => /attached|_chat|search_web|look_at_link|remember|forget/.test(name))).toEqual([]);
	});

	it('a switch of a phone takes its tools away, and only those', async () => {
		const all = await handedOut(true, 'phone'), without = async (off: string) => { const left = await handedOut(true, 'phone', (ability) => ability !== off); return all.filter((name) => !left.includes(name)); };
		expect(await without('build')).toEqual(expect.arrayContaining(['create_overlay', 'add_overlay_elements', 'save_flow', 'set_asset_pack_slot', 'set_overlay_injection']));
		expect((await without('build')).filter((name) => /^(get|list|capture|measure|explain|show)_|correct|submit|remember/.test(name))).toEqual([]);
		expect(await without('results')).toEqual(expect.arrayContaining(['correct_startgg_result']));
		expect((await without('web')).sort()).toEqual(['look_at_link', 'search_web']);
		expect((await without('obs')).length).toBeGreaterThan(0);
		expect((await without('obs')).filter((name) => !/obs/.test(name) && !/command/.test(name))).toEqual([]); // a command is always for OBS
	});

	it('may be long: Claude Code hides an answer over 50,000 characters unless its tool allows it', async () => {
		const { tools } = await (await connect()).listTools();
		for (const { name, _meta } of tools) expect([name, _meta]).toEqual([name, expect.objectContaining(LONG_ANSWERS)]);
		expect(tools.find((t) => t.name === 'show_overlay_preview')!._meta).toHaveProperty('ui.resourceUri'); // and what a tool says itself stays
	});

	it('Melee\'s own HUD counts as there: an AI builds around it, and builds its parts only for a HUD of their own', async () => { // the user's rule, 2027-01-01
		const guide = (await read(await connect(), 'describe_element_options')).text;
		expect(guide).toMatch(/Melee's own HUD is there:\*\* its percents, stocks and timer\. Build around it, never on it and never a second time, and don't\s+ask about it/);
		expect(guide.indexOf('(a) ADD around the game HUD')).toBeLessThan(guide.indexOf('(b) REPLACE it when they ask'));
	});

	it('the guides arrive whole in OpenCode too: it cuts an answer at 50 KB, and its AI in the chat can\'t open the rest', async () => {
		const client = await connect();
		for (const guide of ['describe_element_options', 'get_flow_schemas']) {
			const { text } = await read(client, guide);
			expect([guide, Buffer.byteLength(text) < 50 * 1024, text.split('\n').length < 2000]).toEqual([guide, true, true]);
		}
		// What it leaves out for that is there when asked for.
		expect((await read(client, 'describe_element_options')).text).toContain('`about` "minigames" or "striking"');
		expect((await read(client, 'describe_element_options', { about: 'minigames' })).text).toMatch(/^\*\*Minigames in an overlay/);
		expect((await read(client, 'describe_element_options', { about: 'striking' })).text).toMatch(/^\*\*Stage striking overlays/);
		expect((await read(client, 'get_flow_schemas')).text).toContain('{trigger: "state"}');
		expect((await read(client, 'get_flow_schemas', { trigger: 'state' })).text).toContain('players.1.percent');
	});

	it('list_flows gives every flow in short: big ones stay small, and no address or token goes out', async () => {
		const secret = { ...DEMO_FLOWS.find((f) => f.id === 'demo-stock-lights')!, id: 'mine', aiNote: 'For the living room' };
		(secret.nodes[1].data as Record<string, unknown>).url = 'https://discord.com/api/webhooks/1/s3cret';
		(secret.nodes[1].data as Record<string, unknown>).bearerToken = 's3cret';
		mcpContext.flowService = { workedOn: () => ({ open: null, unsaved: [] }), getFlows: () => [secret, ...DEMO_FLOWS] } as never;
		const { text } = await read(await connect(), 'list_flows');
		expect(text).not.toContain('s3cret');
		expect(text.length).toBeLessThan(10_000);
		const { flows } = JSON.parse(text);
		expect(flows[0]).toEqual({ id: 'mine', name: secret.name, enabled: false, cards: 2, when: ['You lose a stock'], and: [], then: ['POST discord.com'], aiNote: 'For the living room' });
		expect(flows.find((f: { id: string }) => f.id === 'demo-highlights')).toMatchObject({ cards: 84, when: expect.arrayContaining(["Any player's punish ends"]) });
	});

	it('get_flow_timing says which card takes long, and what the last runs did', async () => {
		const flow = { ...DEMO_FLOWS.find((f) => f.id === 'demo-stock-lights')!, id: 'mine' }, card = flow.nodes[1].id, stat = { runs: 2, shortest: 1, longest: 3.04, total: 4.04, last: 3.04 }, asked: unknown[] = [];
		mcpContext.flowService = { getFlow: () => flow, record: (...as: unknown[]) => asked.push(as), timingOf: () => ({ flowId: 'mine', whole: stat, own: stat, cards: { [card]: stat }, tokens: { [card]: { in: 624, out: 82, answers: 2 } }, isRecording: true, recorded: [{ run: 1, at: 'now', isTest: true, ms: 3.04, times: 1, steps: [{ flowId: 'mine', run: 1, isTest: true, card, state: 'failed', detail: '404' }] }] }) } as never;
		expect(JSON.parse((await read(await connect(), 'get_flow_timing', { flowId: 'mine', record: true })).text)).toMatchObject({ whole: { runs: 2, shortest: 1, average: 2, longest: 3, last: 3 }, cards: [{ id: card, card: 'POST discord.com', average: 2, tokensPerAnswer: { in: 312, out: 41 } }], recording: true, lastRuns: [{ isTest: true, steps: [{ card, state: 'failed', detail: '404' }] }] });
		expect(asked).toEqual([['mine', true]]);
	});

	it('names only tools that exist', async () => {
		const names = new Set((await (await connect()).listTools()).tools.map((t) => t.name));
		const mentioned = MCP_INSTRUCTIONS.match(/\b(?:get|list|save|show|preview|set|update|delete|restore|undo|capture|describe|explain|diagnose|submit|mark|obs)_[a-z_]+\b/g) ?? [];
		expect(mentioned.length).toBeGreaterThan(15);
		expect(mentioned.filter((name) => !names.has(name))).toEqual([]);
	});

	// "My webcam and the names beside the game": the guide only knew two narrow columns (the comparison of 2027-01-01).
	it('the guide has a layout with a webcam for both shapes of the game, and its numbers fit', async () => {
		const { text } = await read(await connect(), 'describe_element_options');
		for (const [shape, ratio] of [['4:3', 4 / 3], ['73:60', 73 / 60]] as const) {
			const part = text.slice(text.indexOf('**A webcam')), line = part.split('\n').find((l) => l.startsWith(`  - ${shape}: game [`)) ?? '', lower = Number(/Player 2 the same, (\d+) lower/.exec(part)?.[1]);
			const [game, webcam, name, score] = [...line.matchAll(/\[(\d+), (\d+), (\d+), (\d+)\]/g)].map((m) => m.slice(1).map(Number) as Box);
			expect([game[0] + game[2], Math.round(game[3] * ratio)]).toEqual([512, game[2]]);
			expect(webcam).toEqual([0, 0, game[0], Math.round((game[0] * 9) / 16)]);
			// Under the webcam and inside the column: the name, and the score beside it.
			expect([name[1] > webcam[3], name[0] + name[2] < score[0], score[0] + score[2] + name[0]]).toEqual([true, true, game[0]]);
			// Froggi itself finds nothing to say about it when an AI builds it so.
			const cells = [['plate', 'box', [0, 0, game[0], 288]], ['cam', 'box', webcam], ['one', 'text', name], ['points', 'text', score], ['two', 'text', [name[0], name[1] + lower, name[2], name[3]]]].map(([id, kind, box]) => ({ id: id as string, called: id as string, name: 'CustomString', kind: kind as string, box: box as Box, when: '[]' }));
			expect(gridCheck(cells, cells.map(({ id }) => id))).toEqual([]);
		}
	});

	// "Make the score bigger" brought the whole guide, new notes, a measurement and a preview (the comparison of 2027-01-01).
	it('asks for the guide and the notes only when something new is built: a small change is a look, the change, a look', async () => {
		const client = await connect(), { tools } = await client.listTools();
		expect(mcpInstructions('darwin')).toMatch(/A small change [^\n]*No guide, no new notes/);
		expect(mcpInstructions('darwin')).toMatch(/Flows[^\n]*\n- A small change [^\n]*get_flow, save_flow\. No guide/);
		const said = [mcpInstructions('darwin'), ASSISTANT_INSTRUCTIONS, (await read(client, 'describe_element_options')).text, (await read(client, 'get_flow_schemas')).text, ...tools.map((t) => `${t.name}: ${t.description}`)].flatMap((text) => text.split(/(?<=[.:;])\s+/));
		expect(said.filter((s) => /describe_element_options|overlay-authoring guide|get_flow_schemas|flow guide|Read this before|aiNote|YOUR note|Set it when|keep it current/i.test(s) && /\b(edit|editing|change|changing)\b/.test(s) && !/small change/.test(s))).toEqual([]);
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
		expect(JSON.parse((await read(client, 'get_flow_schemas', { trigger: 'every' })).text)).toEqual({ type: 'every', firesWhen: expect.stringContaining('again and again'), keys: [], sample: {} });
		for (const trigger of ['nope', 'toString']) expect((await read(client, 'get_flow_schemas', { trigger })).isError).toBe(true);
	});
});
