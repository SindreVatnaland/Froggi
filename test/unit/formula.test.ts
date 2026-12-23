import { evaluateFormula, formulaKeys, formulaProblem } from '../../frontend/src/lib/utils/formula';
import { itemTokens } from '../../frontend/src/lib/utils/flowList';

describe('flow formulas', () => {
	const keys = { didKill: true, damage: 87.5, hits: 4, seconds: 0, name: 'Mango', none: null };

	it('arithmetic, precedence, keys (true = 1)', () => {
		expect(evaluateFormula('{{didKill}} * 50 + {{damage}} / 4', keys)).toBeCloseTo(71.875);
		expect(evaluateFormula('-(2 + 3) * 2 % 4', keys)).toBe(-2);
		expect(evaluateFormula('{{none}} + 1', keys)).toBe(1);
		expect(evaluateFormula('{{hits}} / {{seconds}}', keys)).toBe(0); // x / 0 = 0
		expect(evaluateFormula('', keys)).toBe(0);
	});

	it('comparisons, logic, ternary, functions', () => {
		expect(evaluateFormula('({{hits}} >= 4) * 40', keys)).toBe(40);
		expect(evaluateFormula('{{hits}} > 4 || {{didKill}} && !false', keys)).toBe(1);
		expect(evaluateFormula('{{damage}} > 100 ? 30 : 10', keys)).toBe(10);
		expect(evaluateFormula('clamp({{hits}} * 8, 0, 25) + max(1, 2, 3) + min(4, -1) + abs(-2) + round(2.6)', keys)).toBe(25 + 3 - 1 + 2 + 3);
	});

	it('clear errors, never eval', () => {
		expect(() => evaluateFormula('{{name}} * 2', keys)).toThrow(/not a number/);
		expect(() => evaluateFormula('{{missing}} + 1', keys)).toThrow('there is no {{missing}} here');
		expect(() => evaluateFormula('process.exit(1)', keys)).toThrow(/unknown function process|unexpected/);
		expect(() => evaluateFormula('(1 + 2', keys)).toThrow(/missing \)/);
		expect(formulaProblem('{{a}} * 2 +')).toMatch(/ends too early/);
		expect(formulaProblem('{{a}} ? 1 : 0')).toBeNull();
	});

	it('nth: the k-th highest', () => {
		expect(evaluateFormula('nth(1, 3, 9, 4)')).toBe(9);
		expect(evaluateFormula('nth(3, 3, 9, 4)')).toBe(3);
		expect(evaluateFormula('nth(5, 3, 9)')).toBe(0);
	});

	it('??: what counts while a value is empty', () => {
		const t = { percent: null, name: '', damage: 12, who: 'Mango', total: 7, won: false, 'list.count': 0 };
		const all: Record<string, number> = {
			'percent ?? 100': 100, 'damage ?? 100': 12, 'won ?? 5': 0, '{{percent ?? 100}} * 2': 200, '{{percent ?? 1.5}}': 1.5, 'percent ?? name ?? 9': 9, 'percent ?? 5 + 1': 6, '(percent ?? 4) * 2': 8, 'percent ?? 1 ? 5 : 6': 5,
			'name ?? "x" == "x"': 1, '{{name ?? Fox}} == "fox"': 1, '{{who ?? Fox}} == "fox"': 0, '{{percent ?? yes}} ? 7 : 8': 7, '{{percent ?? no}} ? 7 : 8': 8,
			// Another key, and one this When card doesn't hand on.
			'{{percent ?? total}}': 7, 'percent ?? total': 7, '{{other ?? 3}}': 3, 'other ?? 3': 3, '{{other}} ?? 3': 3, 'list[0].score ?? 3': 3, '{{list[-1].score ?? 3}}': 3,
			'{{percent ?? name ?? total}}': 7, '{{percent ?? list[0].score ?? 4}}': 4, '{{percent ?? "Fox"}} == "fox"': 1, '{{percent ?? "5"}} * 2': 10,
			// What isn't used can't fail.
			'damage ?? other': 12, '{{damage}} ?? {{other}}': 12, 'damage ?? who * 2': 12, 'damage ?? count(nothing)': 12,
			// Nothing found, or an empty list.
			'find(list, item.x > 1, item.x) ?? 5': 5, 'highest(list, item.x) ?? 5': 5, 'avg(list, item.x) ?? 5': 5, 'lowest(list, item.x)': 0, 'sum(list, item.x) ?? 5': 0,
			// As before without one: 0, and less than 50.
			'percent + 1': 1, 'percent < 50': 1, '{{percent ??}} + 1': 1, 'percent == null': 1, 'damage == null': 0, 'who == null': 0, 'name == ""': 1, 'percent ?? null ?? 2': 2,
		};
		expect(Object.fromEntries(Object.keys(all).map((formula) => [formula, evaluateFormula(formula, t, { list: [] })]))).toEqual(all);
		expect(() => evaluateFormula('other + 1', t)).toThrow('there is no {{other}} here');
		expect(formulaKeys('{{a ?? 1}} + (b ?? c) + {{d ?? state.x}} + {{e ?? word}}')).toEqual(['a', 'b', 'c', 'd', 'e', 'state.x']);
	});

	it('a value named after ?? that is not there is empty when the flow runs, not a text', () => {
		const run = (formula: string, tokens = {}) => evaluateFormula(formula, tokens, {}, { isKey: (word) => word === 'percent' });
		expect([run('{{item.score ?? item.damage ?? 0}}', { 'item.file': 'x' }), run('{{endPercent ?? percent ?? 7}}'), run('{{who ?? percent ?? Fox}} == "Fox"'), run('{{who ?? damage}} == "damage"')]).toEqual([0, 7, 1, 1]);
	});

	it('a ?? that would only fail while the value is empty is told before', () => {
		const problem = (formula: string) => formulaProblem(formula, (word) => word === 'total');
		expect(['{{a ?? total}} * 2', '{{a ?? 5}} * 2', '{{a ?? nobody}} == "Fox"', 'a ?? b * 2', '{{a ?? }} + 1'].map(problem)).toEqual([null, null, null, null, null]);
		expect(problem('{{a ?? nobody}} * 2')).toBe('Formula "{{a ?? nobody}} * 2": "nobody" is text, not a number');
		expect([problem('{{a ?? 1,5}}'), problem('{{a ?? 50%}}'), problem('{{a ?? {{b}}}}'), problem('a ?? ')].every(Boolean)).toBe(true);
	});

	it('JavaScript style: bare names, paths, ===, strings, Math.*, lambdas — same results as {{keys}}', () => {
		const t = { total: 70, didKill: true, kind: 'punish', 'state.players.1.percent': 120, 'gameList.count': 2, 'gameList.2.score': 90 };
		expect(evaluateFormula('total >= 40 && didKill', t)).toBe(1);
		expect(evaluateFormula('{{total}} >= 40 && {{didKill}}', t)).toBe(1);
		expect(evaluateFormula('kind === "punish" ? 2 : 1', t)).toBe(2);
		expect(evaluateFormula("kind !== 'combo'", t)).toBe(1);
		expect(evaluateFormula('Math.max(state.players.1.percent, total) + Math.floor(1.9)', t)).toBe(121);
		expect(evaluateFormula('gameList.length + gameList[-1].score', t)).toBe(92);
		const item = itemTokens({ score: 55, kill: true }) as Record<string, never>;
		expect(evaluateFormula('item => item.score * 2', item)).toBe(110);
		expect(evaluateFormula('(it) => it.kill && it.score > 40', item)).toBe(1);
		const lists = { gameList: [{ score: 30 }, { score: 90 }] };
		expect(evaluateFormula('count(gameList, h => h.score > 40) + sum(gameList, x => x.score)', {}, lists)).toBe(121);
		expect(formulaKeys('total * 2 + {{damage}} + item.score')).toEqual(expect.arrayContaining(['total', 'damage', 'item.score']));
	});

	it('cannot run code: no eval, no globals, no prototype access, only listed functions', () => {
		for (const attack of ['constructor', 'toString', '__proto__.polluted', 'globalThis.process', 'window.alert']) {
			expect(() => evaluateFormula(attack, { total: 1 })).toThrow(/there is no/);
		}
		for (const attack of ['eval("1")', 'Function("return 1")()', 'require("fs")', 'constructor.constructor("x")()', 'Math.random()', 'fetch("x")']) {
			expect(() => evaluateFormula(attack, { total: 1 })).toThrow(/unknown function|unexpected/);
		}
		expect(() => evaluateFormula('total; process.exit()', { total: 1 })).toThrow(/unexpected/);
		expect(() => evaluateFormula('`${total}`', { total: 1 })).toThrow(/unexpected/);
		expect(() => evaluateFormula('total = 5', { total: 1 })).toThrow(/unexpected/);
	});
});
