import { mostUrgent } from '../../frontend/src/lib/utils/waitingRow';
import { strikeWaits } from '../../frontend/src/lib/utils/strikeStageStatus';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';

// Svelte is only installed in frontend/.
const mockGone: (() => void)[] = [];
jest.mock('svelte', () => ({ onDestroy: (fn: () => void) => mockGone.push(fn) }), { virtual: true });
jest.mock('svelte/store', () => require('../../../frontend/node_modules/svelte/store'), { virtual: true });

describe('rows that wait for the person', () => {
	it('never more than two, the most urgent first, and what asked first when they are alike', () => {
		expect(mostUrgent(new Map<string, 0 | 1 | 2 | 3>([['update', 1], ['nothing', 0], ['result', 2], ['pause', 3]]))).toEqual(['pause', 'result']);
		expect(mostUrgent(new Map<string, 0 | 1 | 2 | 3>([['a', 2], ['b', 2], ['c', 2]]))).toEqual(['a', 'b']);
		expect(mostUrgent(new Map<string, 0 | 1 | 2 | 3>([['a', 0]]))).toEqual([]);
	});

	it('a row gives its place to a more urgent one, and gets it back when that one is done or gone', () => {
		const { waitingRow } = require('../../frontend/src/lib/utils/waitingRow');
		const [next, result, chat] = [waitingRow(), waitingRow(), waitingRow()];
		const yellow: boolean[] = [];
		[next, result, chat].forEach((row, i) => row.subscribe((is: boolean) => (yellow[i] = is)));
		next.set(1);
		result.set(2);
		expect(yellow).toEqual([true, true, false]);
		chat.set(3);
		expect(yellow).toEqual([false, true, true]);
		chat.set(0);
		expect(yellow).toEqual([true, true, false]);
		chat.set(3);
		mockGone[1](); // the page with the result was left
		expect(yellow).toEqual([true, false, true]);
	});
});

describe('what of the striking waits for the host', () => {
	const state = (more: object) => ({ phase: 'striking', connectedPlayers: [1, 2], rps: { p1: null, p2: null, winner: null }, agreement: null, paused: false, ...more }) as unknown as StrikeState;
	const winner = { phase: 'rpsResult', rps: { p1: 'rock', p2: 'paper', winner: 2 } };
	const agreement = { stageId: 31, requestedBy: 1 };

	it('nothing while the players can go on by themselves', () => {
		expect(strikeWaits(undefined, null)).toBeNull();
		expect(strikeWaits(state({}), null)).toBeNull();
		expect(strikeWaits(state({}), 12)).toBeNull();
		expect(strikeWaits(state(winner), 12)).toBeNull();
		expect(strikeWaits(state({ phase: 'setComplete', paused: true }), 0)).toBeNull();
	});

	it('a pause, a request, a winner without a phone, the time', () => {
		expect(strikeWaits(state({ paused: true, agreement }), 0)).toBe('paused');
		expect(strikeWaits(state({ agreement }), 0)).toBe('agreement');
		expect(strikeWaits(state({ ...winner, connectedPlayers: [1] }), null)).toBe('order');
		expect(strikeWaits(state(winner), 0)).toBe('order');
		expect(strikeWaits(state({}), 0)).toBe('time');
	});
});
