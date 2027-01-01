import { answerName, rememberName } from '../../frontend/src/lib/utils/answerName';

const kept: Record<string, string> = {};
beforeAll(() => void (global.localStorage = { getItem: (k: string) => kept[k] ?? null, setItem: (k: string, v: string) => void (kept[k] = v) } as never));
beforeEach(() => Object.keys(kept).forEach((k) => delete kept[k]));

it('the name from Discord is filled in, and the last one while Discord is closed', () => {
	expect(answerName('')).toBe('');
	expect(answerName('nova')).toBe('nova');
	rememberName('nova', 'nova');
	expect(answerName('')).toBe('nova');
	expect(answerName('nova.new')).toBe('nova.new'); // renamed there
});

it('a typed name wins, until they type the one from Discord again; an emptied field was only for that report', () => {
	rememberName('kite', 'nova');
	expect([answerName('nova'), answerName('')]).toEqual(['kite', 'kite']);
	rememberName('', 'nova');
	rememberName('kite', '');
	expect(answerName('nova')).toBe('kite');
	rememberName('nova', 'nova');
	expect(answerName('echo')).toBe('echo');
});
