import { keepPage, lastPage, pageToOpen } from '../../frontend/src/lib/utils/lastPage';
import { alsoCalled, forgetPlayer, keepPlayer, ownPlayer, sideOf } from '../../frontend/src/lib/utils/ownPlayer';
import { pullable } from '../../frontend/src/lib/utils/pull';

describe('Pull down to refresh: where a finger may pull the page', () => {
	type Box = { overflowY?: string; position?: string; touchAction?: string; scrollTop?: number; long?: boolean; tag?: string };
	/** A finger on the first box, which lies in the next one, and so on up to the page. */
	const pull = (boxes: Box[], { still = false, scrolled = 0, zoom = 1, dialog = false } = {}) => {
		const body = { style: { overflow: dialog ? 'hidden' : '' } };
		const [target] = boxes.reduceRight<object[]>(([parentElement], { tag = 'div', long, ...box }) => [{ ...box, scrollTop: box.scrollTop ?? 0, clientHeight: 100, scrollHeight: long ? 900 : 100, parentElement, matches: (rule: string) => rule.includes(tag) }], [body]);
		const view = {
			document: { body, scrollingElement: { scrollTop: scrolled } },
			visualViewport: { scale: zoom },
			getComputedStyle: ({ overflowY = 'visible', position = 'static', touchAction = 'auto' }: Box) => ({ overflowY, position, touchAction }),
		};
		return pullable(target as Element, still, view as unknown as Window);
	};

	it('at the very top of the page, not while scrolling back up and not zoomed in', () => {
		expect(pull([{}, {}])).toBe(true);
		expect(pull([{}, {}], { scrolled: 1 })).toBe(false);
		expect(pull([{}, {}], { scrolled: -20 })).toBe(true); // an iPhone's page bounces past its top
		expect(pull([{}, {}], { zoom: 1.5 })).toBe(false);
	});

	it('not in a list that scrolls by itself, on a slider, on something to drag, in a dialog or on a bar', () => {
		expect(pull([{}, { overflowY: 'auto', long: true }, {}])).toBe(false);
		expect(pull([{}, { overflowY: 'auto' }, {}])).toBe(true); // everything in it is there to see
		expect(pull([{ tag: 'input[type=range]' }, {}])).toBe(false);
		expect(pull([{}, { tag: '[draggable=true]' }, {}])).toBe(false);
		expect(pull([{}, { touchAction: 'none' }])).toBe(false); // the canvas of a flow
		expect(pull([{}, { position: 'fixed' }, {}])).toBe(false);
	});

	it('on a player\'s page the box itself pulls, once what scrolls in it is at its top', () => {
		const page = (scrollTop: number) => [{}, { overflowY: 'auto', long: true, scrollTop }, { position: 'fixed' }];
		expect(pull(page(0), { still: true })).toBe(true);
		expect(pull(page(30), { still: true })).toBe(false);
		expect(pull(page(0), { still: true, dialog: true })).toBe(false); // a question is open: it would be gone
	});
});

describe('Where the installed app goes on', () => {
	const now = Date.UTC(2026, 11, 24, 18);
	const at = (place: unknown, hours = 1) => pageToOpen(JSON.stringify([place, now - hours * 3600_000]), now);

	it('on the page it was on, when that was not long ago', () => {
		expect(at('/obs/dashboard')).toBe('/obs/dashboard');
		expect(at('/set/p/2?t=secret&k=code')).toBe('/set/station?k=code'); // where its player sits down by themselves
		expect(at('/set/p/2?t=secret')).toBe('/set/p/2?t=secret');
		expect(at('/set/station?k=code')).toBe('/set/station?k=code');
		expect(at('/obs/tutorial/overlays')).toBe('/obs/tutorial/overlays');
		expect(at('/obs/dashboard', 4)).toBeNull();
		expect(at('/obs/dashboard', -9)).toBeNull(); // its clock was wrong
	});

	it('never on a page that can be gone, and nowhere else than in Froggi', () => {
		expect(at('/obs/flows/some-id')).toBe('/obs/flows');
		expect(at('/obs/flows/problems')).toBe('/obs/flows/problems');
		expect(at('/obs/overlay/some-id')).toBe('/obs/overlay');
		for (const place of ['/', '/set/p/3?t=x', '/no-such-page', '/obs/debug', '//elsewhere.example', 'https://elsewhere.example', 7, null]) expect([place, at(place)]).toEqual([place, null]);
		expect(pageToOpen(null, now)).toBeNull();
	});

	it('also when it starts without a connection first, but not after an update, in a browser, or in a window without buttons', () => {
		const kept = new Map<string, string>(), address = 'https://my-pc.ts.net/';
		const here: { top?: unknown } = {};
		const app = (page: string, referrer = '', standalone = true) => Object.assign(globalThis, {
			localStorage: { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) },
			window: here, navigator: { standalone }, document: { referrer }, location: new URL(page, address),
		});
		const before = Object.getOwnPropertyDescriptors({ navigator: globalThis.navigator });
		try {
			app('/obs/overlay/some-id/preview');
			here.top = {}; // shown inside the chat
			keepPage(location);
			expect(kept.size).toBe(0);
			here.top = here;
			app('/obs/dashboard');
			keepPage(location);
			app('/live?nonav=1');
			keepPage(location);
			expect((app('/'), lastPage())).toBe('/obs/dashboard');
			expect((app('/', address), lastPage())).toBe('/obs/dashboard'); // the page without a connection loaded itself anew
			expect((app('/', `${address}obs/flows`), lastPage())).toBeNull();
			expect((app('/', '', false), lastPage())).toBeNull();
		} finally {
			for (const name of ['localStorage', 'window', 'document', 'location']) delete (globalThis as Record<string, unknown>)[name];
			Object.defineProperties(globalThis, before);
		}
	});
});

describe('Whose phone it is', () => {
	const kept = new Map<string, string>();
	beforeAll(() => Object.assign(globalThis, { localStorage: { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => kept.set(key, value) } }));
	afterAll(() => delete (globalThis as { localStorage?: unknown }).localStorage);

	it('finds its player in the next set, on either side', () => {
		expect(sideOf(['Nova'], ['Nova', 'Echo'])).toBe(1);
		expect(sideOf(['TSM | Nova'], ['Echo', ' nova'])).toBe(2);
		expect(sideOf(['Kite'], ['Nova', 'Echo'])).toBeNull();
		expect(sideOf([], ['Nova', 'Echo'])).toBeNull();
		expect(sideOf(['Nova'], [])).toBeNull();
	});

	it('is never sure without a name, or when both have it', () => {
		expect(sideOf(['Player 1'], ['Player 1', 'Player 2'])).toBeNull();
		expect(sideOf(['Team 2', 'Nova'], ['Team 1', 'Team 2'])).toBeNull();
		expect(sideOf([''], ['', 'Nova'])).toBeNull();
		expect(sideOf(['Nova'], ['Nova', 'NOVA'])).toBeNull();
	});

	it('knows a team by both its players, not by one of them', () => {
		expect(sideOf(['TSM | Nova / C9 | Moss'], ['Kite / Echo', 'moss / nova'])).toBe(2);
		expect(sideOf(['TSM | Nova / C9 | Moss'], ['Moss', 'Kite'])).toBeNull();
	});

	it('keeps the name they tapped and the one they typed last, until they say it is not them', () => {
		expect(ownPlayer()).toBeNull();
		alsoCalled('Nobody'); // nobody tapped a name here
		expect(ownPlayer()).toBeNull();
		keepPlayer({ names: ['Player 1'], token: 'secret' });
		alsoCalled('Nvoa');
		alsoCalled('Nova');
		expect(ownPlayer()).toEqual({ names: ['Player 1', 'Nova'], token: 'secret' });
		expect(sideOf(ownPlayer()!.names, ['Echo', 'Nova'])).toBe(2);
		forgetPlayer();
		expect(ownPlayer()).toBeNull();
		kept.set('froggi.player', '{"names":"broken'); // whatever is in there
		expect(ownPlayer()).toBeNull();
	});
});
