import { panelDraft, saveNow } from '../../frontend/src/lib/components/obs/overlays/edit/panelDraft';

/** An element's place in the store, and a Froggi that answers every save after `delay` ms (or says no to it). */
function editor(delay = 40, allowed: (x: number) => boolean = () => true) {
	const froggi = { x: 0 };
	let shown = 0;
	let mine: number | undefined;
	let written = false;
	/** Svelte: after every write to the store the panel hears what is there now. */
	const flush = () => {
		while (written) {
			written = false;
			draft.incoming(shown);
		}
	};
	const write = (x: number) => {
		written = true;
		return (shown = x);
	};
	const comes = (x: number) => {
		write(x);
		flush();
	};
	const send = () => {
		const x = shown;
		setTimeout(() => {
			if (allowed(x)) froggi.x = x;
			comes(froggi.x);
		}, delay);
	};
	const draft = panelDraft(() => write(mine ?? shown), send, () => (mine = undefined), true);
	draft.incoming(0);
	return {
		froggi,
		shown: () => shown,
		comes,
		step: () => {
			mine = shown + 1;
			draft.touch();
			draft.changed(mine);
			flush();
		},
	};
}

describe('moving an element with the arrow keys', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => {
		saveNow();
		jest.useRealTimers();
	});

	it('every step counts, whenever the answer to the one before comes', () => {
		for (const delay of [5, 40, 390, 500]) {
			for (const pause of [50, 200, 390, 410, 420, 450, 700]) {
				const { froggi, shown, step } = editor(delay);
				const seen: number[] = [];
				for (let n = 0; n < 6; n++) {
					step();
					jest.advanceTimersByTime(pause);
					seen.push(shown());
				}
				jest.advanceTimersByTime(3000);
				expect({ delay, pause, stored: froggi.x, shown: shown(), seen }).toEqual({ delay, pause, stored: 6, shown: 6, seen: [1, 2, 3, 4, 5, 6] });
			}
		}
	});

	it('a place Froggi says no to goes back', () => {
		const { froggi, shown, step } = editor(40, (x) => x < 3);
		for (let n = 0; n < 4; n++) step();
		jest.advanceTimersByTime(1000);
		expect([froggi.x, shown()]).toEqual([0, 0]);
		step();
		jest.advanceTimersByTime(1000);
		expect([froggi.x, shown()]).toEqual([1, 1]);
	});

	it('undo and the AI are taken over, but not while a step waits', () => {
		const { shown, comes, step } = editor();
		step();
		jest.advanceTimersByTime(1000);
		comes(8);
		expect(shown()).toBe(8);
		step();
		comes(3);
		expect(shown()).toBe(9);
	});
});

describe('typing in a panel while an AI changes the same element', () => {
	type Data = { text: string; color?: string; size?: number };
	/** The panel fills in `size`, which older elements lack. */
	function typing() {
		let shown: Data = { text: 'Kite' }, panel: Data, written = false;
		const sent: Data[] = [], fill = (d: Data) => ({ size: 24, ...d });
		const draft = panelDraft(() => ((written = true), (shown = { ...panel })), () => void sent.push(shown), () => (panel = fill(shown)), false, (now) => (panel = now as Data));
		const flush = () => { for (;;) { const before = JSON.stringify(panel); if (written) { written = false; draft.incoming(shown); } draft.changed({ ...panel }); if (!written && before === JSON.stringify(panel)) return; } };
		panel = fill(shown);
		draft.incoming(shown);
		flush();
		const comes = (next: Data) => { shown = next; draft.incoming(next); flush(); };
		return { sent, comes, now: () => ({ shown, panel }), type: (text: string) => { panel = { ...panel, text }; draft.touch(); flush(); } };
	}
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => { saveNow(); jest.useRealTimers(); });

	it('the typed text stays and the AI\'s color and size come in, before and after the save', () => {
		const e = typing();
		e.type('Kite w');
		e.comes({ text: 'Kite', color: 'gold', size: 30 });
		expect(e.now()).toEqual({ shown: { text: 'Kite w', color: 'gold', size: 30 }, panel: { text: 'Kite w', color: 'gold', size: 30 } });
		jest.advanceTimersByTime(500);
		expect(e.sent.at(-1)).toEqual({ text: 'Kite w', color: 'gold', size: 30 });
		e.type('Kite wi');
		e.comes({ text: 'Kite w', color: 'red', size: 30 }); // the first save, with one more step of the AI
		jest.advanceTimersByTime(500);
		expect(e.sent.at(-1)).toEqual({ text: 'Kite wi', color: 'red', size: 30 });
		e.comes({ text: 'Kite wi', color: 'blue', size: 30 }); // saved, the answer holds the next step
		jest.advanceTimersByTime(3000);
		expect([e.now().panel, e.sent.at(-1)!.color === 'red' || e.sent.at(-1)!.color === 'blue']).toEqual([{ text: 'Kite wi', color: 'blue', size: 30 }, true]);
		e.comes({ text: 'Kite', color: 'blue', size: 30 }); // undo
		expect(e.now()).toEqual({ shown: { text: 'Kite', color: 'blue', size: 30 }, panel: { text: 'Kite', color: 'blue', size: 30 } });
	});
});
