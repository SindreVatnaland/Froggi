import { EventEmitter } from 'events';
import vm from 'vm';

const mockFrames = new Map<number, unknown>();
jest.mock('electron', () => ({ webFrameMain: { fromId: (_process: number, routing: number) => mockFrames.get(routing) } }));

import { muteFrames } from '../../electron/utils/muteFrames';
import { MUTED_PAGE } from '../../frontend/src/lib/models/const';

type Frame = { frameTreeNodeId: number; name: string; parent: Frame | null; got: string[]; executeJavaScript: (code: string) => Promise<void> };
const frame = (frameTreeNodeId: number, name = '', parent: Frame | null = null): Frame => {
	const got: string[] = [];
	return { frameTreeNodeId, name, parent, got, executeJavaScript: async (code) => void got.push(code) };
};

describe('the sound of one Web page element', () => {
	/** Chromium's own tools: what was sent, with the frame it was for. */
	const tools = () => { const sent: [string, any, string | undefined][] = []; let on = false; return Object.assign(new EventEmitter(), { sent, isAttached: () => on, attach: () => { on = true; }, sendCommand: async (method: string, what: unknown, session?: string) => void sent.push([method, what, session]) }); };
	let contents: EventEmitter & { debugger: ReturnType<typeof tools> };
	const created = (made: Frame | null) => contents.emit('frame-created', {}, { frame: made });
	const navigated = (at: Frame) => { mockFrames.set(at.frameTreeNodeId, at); contents.emit('did-frame-navigate', {}, 'https://alerts.example', 200, '', false, 1, at.frameTreeNodeId); };
	beforeEach(() => { mockFrames.clear(); contents = Object.assign(new EventEmitter(), { debugger: tools() }); muteFrames(contents as never); });

	it('silences the frame with its sound off and the frames inside it, and no other', () => {
		const page = frame(1), quiet = frame(2, MUTED_PAGE, page), loud = frame(3, '', page), inside = frame(4, 'player', quiet);
		for (const one of [page, quiet, loud, inside]) created(one);
		for (const one of [page, quiet, loud, inside]) navigated(one);
		expect([page, quiet, loud, inside].map((one) => one.got.length)).toEqual([0, 2, 0, 2]);
	});

	it('silences it again when the page loads again, also under a name of its own', () => {
		const quiet = frame(2, MUTED_PAGE, frame(1));
		created(quiet);
		quiet.name = 'alert-box';
		navigated(quiet);
		navigated(quiet);
		expect(quiet.got).toHaveLength(3);
	});

	it('is there before the scripts of a page that loads itself again, and only in a window that needs it', () => {
		created(frame(3));
		expect(contents.debugger.isAttached()).toBe(false);
		created(frame(2, MUTED_PAGE));
		created(frame(4, MUTED_PAGE));
		contents.debugger.emit('message', {}, 'Target.attachedToTarget', { sessionId: 'other site' });
		const scripts = contents.debugger.sent.filter(([method]) => method === 'Page.addScriptToEvaluateOnNewDocument');
		expect(scripts.map(([, , session]) => session)).toEqual([undefined, 'other site']);
		for (const [name, ran] of [[MUTED_PAGE, true], ['', false]]) {
			const page = vm.createContext({ name, window: { get __froggiMuted() { page.ran = true; return true; } } }) as Record<string, unknown>;
			vm.runInContext(scripts[1][1].source, page);
			expect(!!page.ran).toBe(ran);
		}
	});

	it('takes a frame that is gone', () => {
		expect(() => { created(null); contents.emit('did-frame-navigate', {}, '', 200, '', false, 1, 99); }).not.toThrow();
		expect(() => created(Object.defineProperty(frame(5), 'name', { get: () => { throw new Error('disposed'); } }))).not.toThrow();
	});

	it('the page plays on without a sound, and reads the sound it asked for', () => {
		const quiet = frame(2, MUTED_PAGE);
		created(quiet);
		// A browser, as small as the script needs it. The real one: the stand-in alert pages (injection.md).
		const page = vm.createContext({}) as Record<string, any>;
		vm.runInContext(`
			window = globalThis;
			class HTMLMediaElement { real = false; playing = false; get muted() { return this.real; } set muted(on) { this.real = on; } get src() { return ''; } set src(_) {} get srcObject() { return null; } set srcObject(_) {} get autoplay() { return false; } set autoplay(_) {} play() { this.playing = true; } }
			class Root { heard = {}; addEventListener(type, tell) { this.heard[type] = tell; } querySelectorAll() { return this.there ?? []; } }
			class Element { attachShadow() { return (this.root = new Root()); } }
			document = new Root(); early = new HTMLMediaElement(); document.there = [early];
			class AudioNode { constructor(context) { this.context = context; } connect(to) { this.to = to; return to; } }
			class GainNode extends AudioNode { constructor(context, { gain }) { super(context); this.gain = gain; } }
			class BaseAudioContext { speakers = { maxChannelCount: 2 }; get destination() { return this.speakers; } }
			class AudioContext extends BaseAudioContext { setSinkId(id) { this.sink = id.type; return Promise.resolve(); } }
			class OfflineAudioContext extends BaseAudioContext {}
			class SpeechSynthesis { speak(words) { this.said = words; } }
			before = new AudioContext(); outBefore = before.destination;
			${quiet.got[0]}
		`, page);
		const run = (code: string) => vm.runInContext(code, page);
		expect(run('early.real')).toBe(true);
		expect(run('a = new HTMLMediaElement(); a.muted = false; a.volume = 1; a.play(); [a.playing, a.real, a.muted]')).toEqual([true, true, false]);
		expect(run('b = new HTMLMediaElement(); b.src = "x"; [b.real, b.muted]')).toEqual([true, false]);
		expect(run('c = new HTMLMediaElement(); new Element().attachShadow().heard.play({ target: c }); c.real')).toBe(true);
		expect(run('ctx = new AudioContext(); n = new AudioNode(ctx); n.connect(ctx.destination); [n.to.gain, n.to.to === ctx.speakers, ctx.destination === ctx.destination, ctx.destination.maxChannelCount, ctx.sink]')).toEqual([0, true, true, 2, undefined]);
		expect(run('off = new OfflineAudioContext(); off.destination === off.speakers')).toBe(true);
		expect(run('new AudioNode(before).connect(outBefore); before.sink')).toBe('none');
		expect(run('s = new SpeechSynthesis(); s.speak({ volume: 1 }); s.said.volume')).toBe(0);
	});
});
