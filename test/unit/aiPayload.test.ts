import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { merge } from 'lodash';

jest.mock('electron', () => ({ nativeImage: {}, app: undefined }));

import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { CONDITIONS, PAYLOAD_KEYS } from '../../electron/services/mcp/tools/overlayPayload';
import { registerOverlayReadTools } from '../../electron/services/mcp/tools/overlayRead';
import { registerOverlaySchemaTools } from '../../electron/services/mcp/tools/overlaySchema';
import { registerOverlayWriteTools } from '../../electron/services/mcp/tools/overlayWrite';
import { getNewOverlay } from '../../electron/utils/overlayHandler';
import { buildGridItem } from '../../electron/utils/overlayItems';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { AnimationTrigger, VisibilityOption } from '../../frontend/src/lib/models/types/animationOption';
import type { ElementPayload } from '../../frontend/src/lib/models/types/overlay';
import { optionLabel } from '../../frontend/src/lib/utils/optionLabel';
import { getDefaultElementPayload, getNewElementPayload } from '../../frontend/src/lib/utils/overlayElementDefaults';

const IN = LiveStatsScene.InGame;
const overlay = getNewOverlay(), scene = overlay[IN];
const client = new Client({ name: 'test', version: '0' });
const ask = async (name: string, args: object) => {
	const { content, isError } = (await client.callTool({ name, arguments: { overlayId: overlay.id, statsScene: IN, ...args } })) as { content: { text: string }[]; isError?: boolean };
	return { text: content[0].text, isError: !!isError };
};
const stored = (id = 'score') => scene.layers[0].items.find((item) => item.id === id)!.data;
const update = (payload: object, more = {}) => ask('update_overlay_element', { itemId: 'score', payload, ...more });
/** What is stored after an AI sent this. */
const sent = async (payload: object) => {
	const { text, isError } = await update(payload);
	expect([text, isError]).toEqual([text, false]);
	return stored();
};
const refusal = async (payload: object) => {
	const before = JSON.stringify(scene), { text, isError } = await update(payload);
	expect([text, isError, JSON.stringify(scene) === before]).toEqual([text, true, true]);
	return text;
};
const shownWhen = (...selectedOptions: object[]) => ({ visibility: { selectedOptions } });

beforeAll(async () => {
	mcpContext.overlayStore = {
		getOverlayById: async () => overlay,
		changeScene: async (_id: string, _scene: string, change: (s: typeof scene) => void) => (change(scene), scene),
		addItemsToScene: async (_id: string, _scene: string, items: { id: string; elementId: number; payload: ElementPayload; position?: object }[]) => {
			scene.layers[0].items.push(...items.map(({ id, elementId, payload, position }) => buildGridItem(elementId, payload, scene.layers[0].items, position, id)));
			return { scene, addedIds: items.map(({ id }) => id) };
		},
	} as never;
	mcpContext.overlayHistory = { rows: async () => [] } as never;
	const server = new McpServer({ name: 'test', version: '0' }), [a, b] = InMemoryTransport.createLinkedPair();
	registerOverlayWriteTools(server);
	registerOverlayReadTools(server);
	registerOverlaySchemaTools(server);
	await Promise.all([server.connect(a), client.connect(b)]);
});
beforeEach(() => void (scene.layers[0].items = [buildGridItem(CustomElement.CustomString, getDefaultElementPayload(), [], { x: 100, y: 200, w: 40, h: 20 }, 'score')]));

describe('a condition an AI sets', () => {
	// Haiku sent the editor's words, Froggi said ok, and the score was hidden in every game (the comparison of 2027-01-01).
	it('is taken by its name and by the words the editor shows, also with a "not" in them', async () => {
		for (const [said, state, saved] of [['The game is ranked', 2, 2], ['The game is not ranked', 1, 2], ['the game is not ranked', 2, 1], ['Game Mode Ranked', 1, 1], ['game mode ranked', 1, 1], ['The game is ranked', true, 1], ['The game is ranked', false, 2]] as const)
			expect([said, state, (await sent(shownWhen({ [said]: state }))).visibility.selectedOptions]).toEqual([said, state, [{ 'Game Mode Ranked': saved }]]);
		expect((await sent(shownWhen({ 'The game is paused': 1, 'Player 1 is alive': 1 }, { '{{shared.Season_wins}} >= 10': 1 }))).visibility.selectedOptions).toEqual([{ 'Game Paused': 1, 'Player 1 Alive': 1 }, { '{{shared.Season_wins}} >= 10': 1 }]);
		// Only one is asked for: no list needed. Several would be "one of them" in one object, and both in a list.
		expect((await sent({ visibility: { selectedOptions: { 'Game Mode Ranked': 2 } } })).visibility.selectedOptions).toEqual([{ 'Game Mode Ranked': 2 }]);
		expect(await refusal({ visibility: { selectedOptions: { 'Game Mode Ranked': 2, 'Game Paused': 1 } } })).toContain('list');
	});

	it('that does not exist is refused, with the three nearest names', async () => {
		const text = await refusal(shownWhen({ 'Ranked Game': 2 }));
		expect(text).toContain('"Ranked Game"');
		expect(text).toContain('"Game Mode Ranked" (The game is ranked)');
		expect(text.match(/" \(/g)).toHaveLength(3);
		expect(await refusal(shownWhen({ 'Game Mode Ranked': 3 }))).toContain('1 = ');
		// It is only ever an event: as a condition it never holds.
		expect(await refusal(shownWhen({ 'Strike: Any Stage Struck': 1 }))).toContain('animationTrigger');
	});

	it('every one that an AI is offered is known by its name and by its words, and all of them can hold', async () => {
		expect(CONDITIONS.filter((name) => /Trigger|Any Stage|Either/.test(name))).toEqual([]);
		for (let i = 0; i < CONDITIONS.length; i += 40) {
			const names = CONDITIONS.slice(i, i + 40), groups = (of: (name: string) => string) => names.map((name) => ({ [of(name)]: 1 }));
			expect((await sent(shownWhen(...groups(optionLabel)))).visibility.selectedOptions).toEqual(groups(String));
			expect((await sent(shownWhen(...groups(String)))).visibility.selectedOptions).toEqual(groups(String));
		}
		const { visibility } = JSON.parse((await ask('list_overlay_conditions', { kind: 'visibility', search: 'struck' })).text);
		expect(visibility.options.map(({ name }: { name: string }) => name).filter((name: string) => !CONDITIONS.includes(name as VisibilityOption))).toEqual([]);
	});

	it('is a trigger: the same, in every animation of the element', async () => {
		const plays = (selectedOptions: object) => ({ animationTrigger: { in: { type: 'scale' }, selectedOptions } });
		const { animationTrigger, extraAnimationTriggers } = await sent({ ...plays({ 'Player 1 Percent Increase': true, 'Player2 Stock Loss': false }), extraAnimationTriggers: [{ in: { type: 'fade' }, selectedOptions: [{ 'Player 2 takes damage': true }] }] });
		expect([animationTrigger.selectedOptions, extraAnimationTriggers![0].selectedOptions]).toEqual([{ 'Player1 Percent Increase': true, 'Player2 Stock Loss': false }, { 'Player2 Percent Increase': true }]);
		expect(await refusal(plays({ 'Player 1 Hit': true }))).toMatch(/No trigger "Player 1 Hit".*"Player1 \w/);
		expect(await refusal({ extraAnimationTriggers: [{ selectedOptions: { 'Player 1 Hit': true } }] })).toContain('Player 1 Hit');
		for (const name of Object.values(AnimationTrigger).filter((n) => n !== AnimationTrigger.None)) expect((await sent(plays({ [optionLabel(name)]: true }))).animationTrigger.selectedOptions).toHaveProperty([name], true);
	});

	it('comes back in the words of the editor, and that no picture shows it', async () => {
		const { conditions } = JSON.parse((await update(shownWhen({ 'Game Mode Ranked': 2 }, { 'Player 1 Alive': 1, 'Game Paused': 1 }))).text);
		expect(conditions).toEqual([expect.stringMatching(/^Text: shown when the game is not ranked, and Player 1 is alive or the game is paused\.$/), expect.stringMatching(/picture/)]);
		for (const always of [[], [{ 'Game Paused': 0 }]]) expect(JSON.parse((await update(shownWhen(...always))).text).conditions).toEqual([expect.stringMatching(/always shown/i)]);
		expect(JSON.parse((await update({ string: 'GG' })).text)).not.toHaveProperty('conditions');
		const elements = [{ elementId: CustomElement.CustomString, payload: { string: 'GG', ...shownWhen({ 'The game is paused': 1 }) }, position: { x: 0, y: 0, w: 50, h: 20 } }, { elementId: CustomElement.CustomBox, position: { x: 60, y: 0, w: 50, h: 20 } }];
		expect(JSON.parse((await ask('add_overlay_elements', { elements })).text).conditions).toEqual(['GG: shown when the game is paused.', expect.stringMatching(/picture/)]);
	});
});

describe('the fields an AI sends', () => {
	it('the list of them has everything an element can have', () => {
		for (const id of [undefined, ...Object.values(CustomElement).filter((v): v is CustomElement => typeof v === 'number')]) expect(Object.keys(getNewElementPayload(id)).filter((key) => !(key in PAYLOAD_KEYS))).toEqual([]);
	});

	it('unknown ones are refused, and it hears the right one', async () => {
		for (const [payload, right] of [
			[{ text: 'Winners final' }, '"string"'], [{ data: shownWhen({ 'Game Mode Ranked': 2 }) }, 'right into payload'], [{ data: null }, 'right into payload'],
			[{ color: '#ffffffff' }, 'css.color'], [{ alignment: 'left' }, 'class.alignment'], [{ rotate: 5 }, 'transform.rotate'], [{ style: {} }, 'css'], [{ letter_spacing: 5 }, 'letterSpacing'],
			[{ position: { x: 1 } }, 'beside payload'], [{ fontSize: 20 }, 'position'], [{ wobble: 1 }, 'describe_element_options'],
		] as [object, string][]) {
			const text = await refusal(payload);
			expect([text, text.includes(`"${Object.keys(payload)[0]}"`), text.includes(right)]).toEqual([text, true, true]);
		}
		// The element with a flow's text has one by that name.
		expect((await sent({ text: { key: 'caster' }, string: 'Nova' })).text).toEqual({ key: 'caster' });
		expect((await sent({ letterSpacing: 10, capitals: true, assetPack: 'builtin-stock', row: 2 })).letterSpacing).toBe(10);
	});

	it('beside payload, where they would get lost, are refused with the place they belong to', async () => {
		const at = { x: 0, y: 0, w: 50, h: 20 }, add = (more: object) => ask('add_overlay_elements', { elements: [{ elementId: CustomElement.CustomString, position: at, ...more }] });
		for (const [more, right] of [[shownWhen({ 'Game Paused': 1 }), 'payload'], [{ string: 'GG' }, 'payload'], [{ style: { color: '#fff' } }, 'payload.css'], [{ color: '#fff' }, 'payload.css.color'], [{ text: 'GG' }, 'payload.string'], [{ x: 5 }, 'position'], [{ layer: 2 }, 'layerIndex']] as [object, string][]) {
			const { text, isError } = await add(more);
			expect([text, isError, text.includes(`"${Object.keys(more)[0]}"`), text.includes(right)]).toEqual([text, true, true, true]);
		}
		expect((await ask('add_overlay_element', { elementId: CustomElement.CustomString, string: 'GG' })).text).toContain('payload');
		expect((await ask('update_overlay_element', { itemId: 'score', css: { color: '#ff0000ff' } })).isError).toBe(true);
		const version = { title: 'B', changes: [{ itemId: 'score', css: { color: '#ff0000ff' } }] };
		expect((await ask('preview_overlay_options', { options: [{ title: 'A', changes: [{ itemId: 'score', payload: {} }] }, version] })).text).toMatch(/payload.*options\[1\]\.changes\[0\]/);
		expect(scene.layers[0].items).toHaveLength(1);
		// An app that began its chat before this version still sends the layer.
		expect((await update({ string: 'GG' }, { layerIndex: 0 })).isError).toBe(false);
	});

	it('an element that does not exist: the nearest ones, by name or by number', async () => {
		const wrong = async (elementId: unknown) => { const { text, isError } = await ask('add_overlay_elements', { elements: [{ elementId }] }); expect(isError).toBe(true); return text; };
		expect(await wrong('InGameTimer')).toContain('InGameTimer (4306)');
		expect(await wrong('Player 1 stocks')).toMatch(/Stock\w* \(\d+\)/);
		expect(await wrong(43060)).toContain('InGameTimer (4306)');
		expect(await wrong(90001)).toMatch(/"?90001"?.*\(\d+\).*\(\d+\).*\(\d+\).*list_element_types/);
	});
});

describe('values that would draw nothing', () => {
	it('become the ones that do', async () => {
		for (const [said, saved] of [['left', 'justify-start'], ['center', 'justify-center'], ['right', 'justify-end'], ['flex-end', 'justify-end'], ['justify-start', 'justify-start'], ['justify-start items-end', 'justify-start items-end']]) {
			expect((await sent({ class: { alignment: said } })).class.alignment).toBe(saved);
			expect((await sent({ percent: { align: said } })).percent.align).toBe(saved);
		}
		for (const [said, saved] of [['0.15rem', '0.15rem solid'], ['0.15rem solid', '0.15rem solid'], [0.2, '0.2rem solid'], ['0', '0rem solid'], ['none', '0rem solid'], ['8px solid', '0.5rem solid']]) expect((await sent({ css: { borderTop: said } })).css.borderTop).toBe(saved);
		expect((await sent({ class: { rounded: 'rounded-lg' } })).class.rounded).toBe('rounded-lg');
	});

	it('are refused when nobody knows what is meant', async () => {
		expect(await refusal({ class: { alignment: 'top' } })).toContain('justify-start');
		expect(await refusal({ css: { borderLeft: '2px solid #ffffff' } })).toContain('borderColor');
		expect(await refusal({ class: { rounded: 'rounded-b' } })).toContain('rounded-lg');
	});

	it('only in what the AI sends: what was stored before stays as it is', async () => {
		merge(stored(), { class: { alignment: 'right' }, css: { borderTop: '0.15rem' }, visibility: { selectedOptions: [{ 'The game is ranked': 2 }] } });
		const { class: of, css, visibility, string } = await sent({ string: 'GG' });
		expect([of.alignment, css.borderTop, visibility.selectedOptions, string]).toEqual(['right', '0.15rem', [{ 'The game is ranked': 2 }], 'GG']);
	});
});

describe('what an AI reads', () => {
	it('calls a text "string", as it is written', async () => {
		await update({ string: 'Winners final' });
		expect(JSON.parse((await ask('list_elements', {})).text)[0]).toMatchObject({ string: 'Winners final' });
		const layer = JSON.parse((await ask('get_overlay', { layerIndex: 0 })).text);
		expect(layer.items[0]).toMatchObject({ id: 'score', payload: { string: 'Winners final' } });
		expect(layer.items[0]).not.toHaveProperty('data');
	});

	it('has one whole payload with animations to start from, that can be sent as it is', async () => {
		const { example } = JSON.parse((await ask('list_overlay_animations', {})).text);
		expect(Object.keys(example)).toEqual(['visibility', 'animationTrigger']);
		expect(await sent(example)).toMatchObject(example);
	});

	it('says payload, name and the values that count: never data, never label', async () => {
		const texts = [...(await client.listTools()).tools.map(({ name, description }) => `${name}: ${description}`), ...(await Promise.all([['describe_element_options', {}], ['list_overlay_conditions', {}], ['list_overlay_animations', {}], ['list_element_types', { filter: 'percent' }]].map(([name, args]) => ask(name as string, args as object)))).map(({ text }) => text)];
		expect(texts.flatMap((text) => text.match(/.{0,40}(\bdata\.(?!name)[a-z]|<label>|\(data\)).{0,40}/g) ?? [])).toEqual([]);
		const guide = texts.find((text) => text.includes('## Payload shape'))!;
		for (const words of ['justify-start', '"0.15rem solid"', 'rounded-lg', 'payload.class.alignment']) expect([words, guide.includes(words)]).toEqual([words, true]);
	});
});
