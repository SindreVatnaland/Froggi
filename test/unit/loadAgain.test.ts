import { isCrash, loadAgain } from '../../frontend/src/lib/utils/loadAgain';

const error = (message: string) => ({ message }) as unknown as Event;
const kept: Record<string, string> = {}, reload = jest.fn();

beforeEach(() => {
	jest.useFakeTimers();
	for (const key of Object.keys(kept)) delete kept[key];
	reload.mockClear();
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	Object.assign(globalThis, { location: { reload }, sessionStorage: { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => (kept[k] = v) } });
});
afterEach(() => jest.useRealTimers());

describe('a page loads again after a crash', () => {
	it('not because the browser measured a size once more', () => {
		const quiet = error('ResizeObserver loop completed with undelivered notifications.');
		expect([isCrash(quiet), isCrash(error('Uncaught TypeError: x is undefined')), isCrash({} as Event)]).toEqual([false, true, true]);
		loadAgain(quiet);
		jest.advanceTimersByTime(5_000);
		expect(reload).not.toHaveBeenCalled();
	});

	it('once, and not over and over', () => {
		for (let i = 0; i < 9; i++) {
			loadAgain(error('Uncaught Error: broken'));
			jest.advanceTimersByTime(3_000);
		}
		expect(reload).toHaveBeenCalledTimes(1);
		jest.advanceTimersByTime(10_000);
		loadAgain(error('Uncaught Error: broken'));
		jest.advanceTimersByTime(3_000);
		expect(reload).toHaveBeenCalledTimes(2);
	});
});
