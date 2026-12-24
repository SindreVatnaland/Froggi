import 'reflect-metadata';
import type { Flow, FlowAction } from '../../frontend/src/lib/models/types/flow';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import type { Overlay } from '../../frontend/src/lib/models/types/overlay';
import { describe as inWords } from '../../frontend/src/lib/components/flows/flowOptions';
import { elementName, getElementKind } from '../../frontend/src/lib/utils/elementKind';
import { overlayWarnings } from '../../frontend/src/lib/utils/overlayWarnings';

jest.mock('electron', () => ({ app: { getPath: () => '/tmp', getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { FlowService } = require('../../electron/services/flowService') as typeof import('../../electron/services/flowService');
const { ElectronHighlightStore } = require('../../electron/services/store/storeHighlights') as typeof import('../../electron/services/store/storeHighlights');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });

const flowWith = (action: FlowAction, more: Partial<Flow> = {}): Flow => ({ id: 'f', name: 'F', enabled: true, nodes: [{ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data: action }], edges: [], ...more });
/** "Set text" on Froggi's own flow service. `sent` = what the overlays get. */
const setup = () => {
	const sent: Record<string, string>[] = [], state: Record<string, unknown> = {};
	const store = new ElectronHighlightStore(none, { sendMessage: (topic: string, texts: Record<string, string>) => topic === 'FlowTexts' && sent.push(texts) } as never);
	const service = new FlowService(none, none, none, none, { initializing: new Promise(() => undefined) } as never, none, none, none, none, none, none, none, none, none, store, none, { usedNames: [] } as never, none, none);
	service.stateTokens = () => ({ ...state }) as never;
	const run = (flow: Flow, tokens: Record<string, unknown> = {}) => {
		service['flows'] = [flow];
		return service['runAction'](flow, flow.nodes[0].data as FlowAction, { type: 'gameStart', tokens: { ...state, ...tokens } } as never);
	};
	return { sent, state, store, service, run };
};

describe('Set text', () => {
	beforeEach(() => jest.useFakeTimers());
	afterEach(() => jest.useRealTimers());

	it('writes a text on a name, other names stay, and an empty text clears it', async () => {
		const { store, sent, run } = setup();
		expect(await run(flowWith({ type: 'setText', key: ' title ', text: '{{playerName}}: {{didKill}}' }), { playerName: 'Nova', didKill: true })).toBe('Text "title": Nova: yes');
		await run(flowWith({ type: 'setText', key: '', text: 'x' })); // no name: the one a new element has
		await run(flowWith({ type: 'setText', key: 'more', text: 'Hi' }));
		expect(store.currentTexts()).toEqual({ title: 'x', more: 'Hi' });
		expect(await run(flowWith({ type: 'setText', key: 'more', text: '{{playerName}}' }), { playerName: null })).toBe('Text "more" cleared');
		expect(sent.at(-1)).toEqual({ title: 'x' });
	});

	it('is sent once while it stays the same, and never longer than an overlay can show', async () => {
		const { store, sent, run } = setup();
		await run(flowWith({ type: 'setText', key: 'a', text: 'Hi' }));
		await run(flowWith({ type: 'setText', key: 'a', text: 'Hi' }));
		expect(sent).toHaveLength(1);
		await run(flowWith({ type: 'setText', key: 'a', text: '{{body}}' }), { body: 'x'.repeat(60000) });
		expect(store.currentTexts().a).toHaveLength(1000);
	});

	it('kept up to date: the game goes on in it, what the flow had stays, and only a change is sent', async () => {
		const { store, state, sent, run } = setup();
		state['state.players.1.percent'] = 10;
		await run(flowWith({ type: 'setText', key: 'a', text: '{{playerName}} {{state.players.1.percent}}%', isLive: true }), { playerName: 'Nova' });
		expect(store.currentTexts().a).toBe('Nova 10%');
		jest.advanceTimersByTime(5000);
		expect(sent).toHaveLength(1);
		state['state.players.1.percent'] = 45.5;
		jest.advanceTimersByTime(300);
		expect(store.currentTexts().a).toBe('Nova 45.5%');
		for (let i = 0; i < 1000; i++) (state['state.players.1.percent'] = i), jest.advanceTimersByTime(1);
		expect(sent.length).toBeLessThanOrEqual(7); // a few times a second, not for every hit
	});

	it('a value that is gone leaves nothing behind: the names of a set that was closed', async () => {
		const { store, state, run } = setup();
		state['state.strike.p1.name'] = 'Nova';
		await run(flowWith({ type: 'setText', key: 'a', text: 'Now: {{state.strike.p1.name}}', isLive: true }));
		expect(store.currentTexts().a).toBe('Now: Nova');
		delete state['state.strike.p1.name'];
		jest.advanceTimersByTime(300);
		expect(store.currentTexts().a).toBe('Now:');
	});

	it('without the switch it stays as it was', async () => {
		const { store, state, run } = setup();
		state['state.score.1'] = 1;
		await run(flowWith({ type: 'setText', key: 'a', text: '{{state.score.1}}' }));
		state['state.score.1'] = 2;
		jest.advanceTimersByTime(2000);
		expect(store.currentTexts().a).toBe('1');
		expect(jest.getTimerCount()).toBe(0);
	});

	it.each<[string, (s: ReturnType<typeof setup>, live: Flow) => unknown]>([
		['its flow is turned off', ({ service }, live) => (service['flows'] = [{ ...live, enabled: false }])],
		['its flow is gone', ({ service }) => (service['flows'] = [])],
		['its card says something else', ({ service }, live) => (service['flows'] = [flowWith({ type: 'setText', key: 'a', text: '{{state.score.2}}', isLive: true }, { id: live.id })])],
		['another card wrote on the name', ({ run }) => run(flowWith({ type: 'setText', key: 'a', text: '1' }))],
	])('stops following when %s', async (_, end) => {
		const s = setup(), live = flowWith({ type: 'setText', key: 'a', text: '{{state.score.1}}', isLive: true });
		s.state['state.score.1'] = 1;
		await s.run(live);
		await end(s, live);
		s.state['state.score.1'] = 2;
		jest.advanceTimersByTime(2000);
		expect(s.store.currentTexts().a).toBe('1');
		expect(jest.getTimerCount()).toBe(0);
	});
});

describe('Text from a flow', () => {
	const overlay = (data: object) => ({ [LiveStatsScene.InGame]: { layers: [{ items: [{ id: 'i', elementId: CustomElement.FlowText, data }] }] } }) as unknown as Overlay;
	const warned = (data: object, flows: Flow[]) => overlayWarnings(overlay(data), flows)[LiveStatsScene.InGame]?.i;

	it('warns while no flow that is on writes on its name', () => {
		const on = flowWith({ type: 'setText', key: 'news', text: 'x' });
		expect(warned({ text: { key: 'news' } }, [on])).toBeUndefined();
		expect(warned({ text: { key: 'news' } }, [{ ...on, enabled: false }])).toEqual([{ text: 'No text here yet: the flow "F" is off.', flow: { id: 'f', name: 'F' } }]);
		expect(warned({}, [on])).toEqual([{ text: 'No text here yet: no flow sets "title" (card "Set text").' }]);
	});

	it('is a text, and has the name of the picker', () => {
		expect(getElementKind(CustomElement.FlowText)).toBe('text');
		expect(elementName({ elementId: CustomElement.FlowText })).toBe('Text from a flow');
	});

	it('the card reads as a sentence', () => {
		const card = (data: FlowAction) => inWords({ id: 'a', kind: 'action', position: { x: 0, y: 0 }, data });
		expect(card({ type: 'setText', key: 'news', text: 'Hi', isLive: true })).toBe('Text "news" shows Hi, kept up to date');
		expect(card({ type: 'setText', key: '', text: '' })).toBe('Clear text "title"');
	});
});
