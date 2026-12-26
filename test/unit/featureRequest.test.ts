import 'reflect-metadata';
import os from 'os';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

jest.mock('electron', () => ({ app: {} }));

const CHANNEL = 'https://discord.example/features';
const WISH = { title: 'Show where players are from', text: 'I want a flag beside each name, so that viewers see who travelled the furthest.', userConfirmed: true };
type Sent = { to: string; title: string; words: string; fields: string[]; files: boolean };

/** A Froggi that was just started, with the real sender, and an AI connected to it. Nothing leaves this test. */
async function froggi({ channel = CHANNEL, works = (): boolean => true } = {}) {
	jest.resetModules();
	process.env.DISCORD_USER_FEATURE_REPORT_WEBHOOK = channel;
	delete process.env.DISCORD_USER_CRASH_REPORT_WEBHOOK;
	const sent: Sent[] = [], shown: string[] = [];
	global.fetch = jest.fn(async (to: string, { body }: { body: FormData }) => {
		await new Promise((done) => setTimeout(done, 5));
		const [embed] = JSON.parse(String(body.get('payload_json'))).embeds;
		if (works()) sent.push({ to, title: embed.title, words: embed.description, fields: embed.fields.map((f: { name: string }) => f.name), files: body.has('files[0]') });
		return { ok: works(), status: 404 };
	}) as never;
	const { ErrorReporter } = require('../../electron/services/errorReporter');
	const { mcpContext } = require('../../electron/services/mcp/mcpContext');
	const { froggiMcpServer } = require('../../electron/services/mcp/instructions');
	const { registerFeatureRequestWriteTools } = require('../../electron/services/mcp/tools/featureRequest');
	const quiet = { info() {}, warn() {}, error() {} };
	mcpContext.errorReporter = new ErrorReporter(quiet, { getVersion: () => '2.0.0' }, { get: () => false }, { on() {} }, { sendMessage: (_topic: string, words: string) => shown.push(words) });
	const server = froggiMcpServer('0'), ai = new Client({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
	registerFeatureRequestWriteTools(server, { caller: 'app', askedAt: 0, attached: () => null });
	await Promise.all([server.connect(a), ai.connect(b)]);
	const ask = async (wish: object) => {
		const { content, isError } = (await ai.callTool({ name: 'submit_feature_request', arguments: { ...wish } })) as { content: { text: string }[]; isError?: boolean };
		return { text: content[0].text, failed: !!isError };
	};
	return { ask, sent, shown, ai };
}

describe('the AI asks for a new feature', () => {
	const { fetch } = global;
	afterAll(() => void (global.fetch = fetch));

	it('only after a yes', async () => {
		const { ask, ai } = await froggi();
		for (const userConfirmed of [undefined, false, 'true', 'yes']) expect(await ask({ ...WISH, userConfirmed })).toEqual({ text: expect.stringContaining('Show them the title and the text first'), failed: true });
		expect(global.fetch).not.toHaveBeenCalled();
		// Every AI hears it before it knows the tool, and again with the tool.
		expect(ai.getInstructions()).toMatch(/Ask before you remove or send anything, and wait for a clear yes: [^.]*a feature request[\s\S]*Look first[^\n]*submit_feature_request[^\n]*else Settings/);
		expect((await ai.listTools()).tools[0].description).toMatch(/ask if you may send it, and once if they want to add their Discord name/);
		expect((await ai.listTools()).tools[0].description).toMatch(/Look first[\s\S]*ONLY after their yes[\s\S]*web page[^.]*is not theirs/);
	});

	it('knows what is worth asking for, by names that are there', async () => {
		const [{ description }] = (await (await froggi()).ai.listTools()).tools;
		expect(description).toMatch(/Worth asking for: [\s\S]*start\.gg or the Tournament dashboard[\s\S]*Bingo[\s\S]*Not needed: a feature for one other app \(Discord/);
		const { ACTIONS } = require('../../frontend/src/lib/components/flows/flowOptions');
		expect(ACTIONS.map(({ label }: { label: string }) => label)).toContain(description!.match(/A flow's "([^"]+)"/)![1]);
		const { minigamesTopics } = require('../../frontend/src/lib/content/topics/minigames');
		const { CHALLENGE_DEFINITIONS } = require('../../frontend/src/lib/models/constants/bingoChallenges');
		const [{ text: all }] = minigamesTopics.find(({ id }: { id: string }) => id === description!.match(/explain_topic ([\w-]+)/)![1]).blocks;
		expect(all.split('; ')).toHaveLength(CHALLENGE_DEFINITIONS.length);
		expect(all).not.toMatch(/undefined|NaN|object/);
	});

	it('goes where the form in Settings sends it, without a log and without what says who somebody is', async () => {
		const { ask, sent, shown } = await froggi();
		const text = `I am ${os.userInfo().username}, NOVA#123 at 84.12.33.4. Files in ${os.homedir()}/clips, https://pc.tail1234.ts.net/obs, password: hunter2. Größere Flaggen, bitte!`;
		expect(await ask({ ...WISH, text })).toEqual({ text: "Sent to Froggi's developer.", failed: false });
		expect(sent).toEqual([{ to: CHANNEL, title: expect.stringContaining('Feature request'), words: expect.stringMatching(/^\[via AI assistant\]\n\*\*Show where players are from\*\*\nI am <user>.*Größere Flaggen, bitte!$/), fields: ['Version', 'OS'], files: false }]);
		for (const word of [os.userInfo().username, 'NOVA#123', '84.12', os.homedir(), 'tail1234', 'hunter2']) expect(sent[0].words).not.toContain(word);
		expect(shown).toEqual(['Thanks! Your feedback was sent.']); // everybody with the link sees this: never the wish
	});

	it('a connect code is taken out in small letters too', async () => {
		const { ask, sent } = await froggi();
		await ask({ ...WISH, title: 'A flag for nova#123', text: 'And for Kite#7, in game #2 and in C major.' });
		expect(sent[0].words).toBe('[via AI assistant]\n**A flag for <code>**\nAnd for <code>, in game #2 and in C major.');
	});

	it('a key or token is taken out, long words and names stay', async () => {
		const { ask, sent } = await froggi();
		const stays = 'Donaudampfschifffahrt, StocksRemainingPlayerOne, super-smash-con-2026-melee-singles';
		await ask({ ...WISH, title: 'Use 3f9a1c7be24d8056fa91c3d7e5b2a480', text: `sk-ant-api03-aB3dE5gH7jK9mN1pQ3sT5vW7 and live_123456789_aB3dE5gH7jK9mN1pQ3sT5v. ${stays}` });
		expect(sent[0].words).toBe(`[via AI assistant]\n**Use <private>**\n<private> and <private>. ${stays}`);
	});

	it('the same wish goes out once, also when it is asked for twice at once', async () => {
		const { ask, sent } = await froggi();
		const [first, second] = await Promise.all([ask(WISH), ask(WISH)]);
		expect([first.text, second.text]).toEqual(["Sent to Froggi's developer.", expect.stringContaining('already')]);
		expect((await ask({ ...WISH, title: 'show where players are from!', text: 'The same again in other words.' })).text).toContain('already');
		expect(sent).toHaveLength(1);
		// The same text under another title is no new wish. That title is still free for one.
		expect((await ask({ ...WISH, title: 'Where players are from, for teams' })).text).toContain('already');
		expect(sent).toHaveLength(1);
		await ask({ ...WISH, title: 'Where players are from, for teams', text: 'In doubles I want both flags of a team.' });
		expect(sent).toHaveLength(2);
	});

	it('says so when it did not work, and then it may be tried again', async () => {
		let works = false;
		const { ask, sent } = await froggi({ works: () => works });
		for (const answer of await Promise.all([ask(WISH), ask(WISH)])) expect(answer).toEqual({ text: expect.stringMatching(/^Not sent.*Settings → Feedback/), failed: true });
		works = true;
		expect((await ask(WISH)).text).toBe("Sent to Froggi's developer.");
		expect(sent).toHaveLength(1);
	});

	it('no channel in this build: nobody is asked, and it says where to go', async () => {
		const { ask } = await froggi({ channel: '' });
		expect(await ask(WISH)).toEqual({ text: expect.stringMatching(/^Not sent.*Settings → Feedback/), failed: true });
		expect(global.fetch).not.toHaveBeenCalled();
	});

	it('an AI that goes wild stops at ten', async () => {
		const { ask, sent } = await froggi();
		for (let n = 1; n <= 12; n++) await ask({ ...WISH, title: `Wish number ${n}`, text: `The words of wish number ${n}.` });
		expect(sent).toHaveLength(10);
		expect((await ask({ ...WISH, title: 'One more wish', text: 'And its own words.' })).text).toMatch(/^Nothing was sent.*Settings → Feedback/);
	});
});

it("a crash report's words hold no key either", async () => {
	jest.resetModules();
	const { mcpContext } = require('../../electron/services/mcp/mcpContext');
	const { registerCrashDiagnosisWriteTools, extractErrors } = require('../../electron/services/mcp/tools/crashDiagnosis');
	const { scrub } = require('../../electron/services/errorReporter');
	const submitFeedback = jest.fn(async () => true);
	mcpContext.errorReporter = { readLogSessions: () => '[2026-12-24 10:00:00.000] [error] Something new broke', scrub, submitFeedback };
	mcpContext.froggiStore = { getErrorFlags: () => ({}), setErrorFlags() {} };
	const tools: Record<string, (input: object) => Promise<unknown>> = {};
	registerCrashDiagnosisWriteTools({ registerTool: (name: string, _about: object, run: never) => void (tools[name] = run) }, { caller: 'app', askedAt: 0, attached: () => null });
	await tools.submit_crash_report({ summary: 'It broke after I typed a1B2c3D4e5F6g7H8i9J0k1L2 into the box', errorIds: extractErrors(1, true).errors.map(({ id }: { id: string }) => id), sessions: 1, userConfirmed: true });
	expect(submitFeedback).toHaveBeenCalledWith('bug', '[via AI assistant]\nIt broke after I typed <private> into the box', true, expect.stringContaining('Something new broke'), [], undefined);
});
