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
