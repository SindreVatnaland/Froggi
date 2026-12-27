import type { FlowTokens } from '../models/types/flow';
import { itemTokens, resolveIndexKey, type ListItem } from './flowList';
import { isShared } from './sharedValues';

/**
 * Flow formulas (Calculate, Timer seconds, List sort / filter / map / count, Set media From / To). Two ways to write the same:
 *   Froggi style  {{total}} >= 40 && {{didKill}}          JavaScript style  total >= 40 && didKill
 * Numbers, keys ({{key}} or a bare name / path: total, state.players.1.percent, gameList[-1].score,
 * gameList.length), "text" / 'text', + − * / %, ( ), == != === !== < <= > >= (→ 1 / 0; text compares as
 * text), && || !, a ? b : c, a ?? b (b while a is empty or not there, also {{a ?? b}} and {{a ?? some text}}), true / false (or yes / no) / null, min max abs round floor ceil clamp(x, lo, hi) nth(k, …)
 * (also as Math.min …). Lists: count(list[, where]), sum / avg / lowest / highest(list, value),
 * find(list, where, value) — where / value run per item: {{item.score}}, item.score or a lambda
 * `it => it.score`. A whole formula may be a lambda too: `item => item.score * 2`. Nothing found = empty.
 *
 * SAFE: a small recursive-descent parser — never eval / Function. Names only read the flow's own keys
 * (own properties, no prototype), and only the functions listed here can be called.
 */
/** null = an empty value: 0 (or no), if ?? doesn't say something else. */
type Val = number | string | null;

export interface FormulaOptions {
	/** Syntax check: unknown keys read as 1 instead of failing. */
	anyKey?: boolean;
	/** Is this word after ?? the name of a value? One that isn't there now is empty, not a text. */
	isKey?: (word: string) => boolean;
	/** The check once more, with every value empty that has a ?? behind it. */
	empty?: boolean;
	/** Collects every key the formula reads (for validation / editor chips). */
	collect?: Set<string>;
}

/** Slippi says "Dream Land N64", stage striking "Dream Land": the same stage. */
export const oneStage = (text: string) => text.replace(/\bdream land n64\b/i, 'Dream Land');

const own = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);
/** After a dot letters of every language: shared.Mål. */
const IDENT = /^[A-Za-z_$][\w$]*(?:\.(?:[A-Za-z_$\u00C0-\u1FFF\u3040-\uFFEF][\w$\u00C0-\u1FFF\u3040-\uFFEF]*|\d+)|\[(?:-?\d+|[A-Za-z_$][\w$]*)\])*/;
const LAMBDA = /^\s*(?:\(\s*([A-Za-z_$][\w$]*)\s*\)|([A-Za-z_$][\w$]*))\s*=>/;

/** `lists`: the flow's lists by name (undefined = only check the syntax; list functions give 0). */
export function evaluateFormula(formula: string, tokens: FlowTokens = {}, lists?: Record<string, ListItem[]>, opts: FormulaOptions = {}): number {
	let src = formula.trim();
	// `x => …` / `(x) => …`: x is the current item (list formulas) — x.score reads {{item.score}}.
	let alias: string | null = null;
	const lambda = LAMBDA.exec(src);
	if (lambda) {
		alias = lambda[1] ?? lambda[2];
		src = src.slice(lambda[0].length).trim();
	}
	let i = 0;
	/** Reading what stands behind ?? of a value that is there: it isn't used, so it can't fail either. */
	let unused = false;
	const fail = (msg: string): never => {
		throw new Error(`Formula "${formula.trim()}": ${msg}`);
	};
	const space = () => {
		while (/\s/.test(src[i] ?? '')) i++;
	};
	const eat = (s: string) => {
		space();
		if (src.startsWith(s, i)) {
			i += s.length;
			return true;
		}
		return false;
	};
	const num = (v: Val): number => {
		if (v === null) return 0;
		if (typeof v === 'number') return v;
		const n = Number(v);
		return v.trim() !== '' && !Number.isNaN(n) ? n : unused ? 0 : fail(`"${v}" is text, not a number`);
	};
	const truthy = (v: Val) => v !== '' && v !== 0 && v !== null;
	const asNumber = (text: string): Val => (text.trim() !== '' && !Number.isNaN(Number(text)) ? Number(text) : text);

	/** A part of what a web request answered (flowAnswer.ts): every site leaves something out now and then. */
	const isAnswer = (key: string) => own(tokens, `${key.split('.')[0]}.statusCode`);
	const keyValue = (raw: string, canMiss = false): Val => {
		let key = resolveIndexKey(raw, tokens);
		if (key.endsWith('.length') && own(tokens, `${key.slice(0, -7)}.count`)) key = `${key.slice(0, -7)}.count`;
		opts.collect?.add(key);
		if (unused) return 1;
		if (canMiss && opts.empty) return null;
		// A list position that doesn't exist (yet), or what a site didn't answer: empty, like an unset value.
		if (!own(tokens, key) && (own(tokens, `${key.split('.')[0]}.count`) || isAnswer(key))) return null;
		// A shared value that nobody saved yet is empty: a counter starts at 0 by itself.
		if (!own(tokens, key)) return opts.anyKey ? 1 : canMiss || isShared(key) ? null : fail(`there is no {{${raw}}} here`);
		const v = tokens[key];
		if (v === null || v === undefined || v === '') return null;
		if (typeof v === 'boolean') return v ? 1 : 0;
		if (typeof v === 'number') return v;
		if (typeof v !== 'string') return fail(`${key} is not a value`);
		return asNumber(v);
	};
	/** What stands behind ?? inside the braces: another value, yes / no, a number, or a text with or without quotes. */
	const otherValue = (word: string, canMiss: boolean): Val => {
		const quoted = /^(["'])(.*)\1$/.exec(word);
		if (quoted) return quoted[2];
		if (/^(true|yes)$/i.test(word)) return 1;
		if (/^(false|no)$/i.test(word)) return 0;
		const key = resolveIndexKey(word, tokens), [list, position] = key.split('.');
		if (own(tokens, key) || (position && own(tokens, `${list}.count`)) || /^(state|item|shared)\./.test(word) || opts.isKey?.(word)) return keyValue(word, canMiss);
		return word ? asNumber(word) : null;
	};
	const FUNCS: Record<string, (...a: number[]) => number> = {
		min: Math.min,
		max: Math.max,
		abs: Math.abs,
		round: Math.round,
		floor: Math.floor,
		ceil: Math.ceil,
		clamp: (x, lo, hi) => Math.min(hi, Math.max(lo, x)),
		nth: (k, ...values) => [...values].sort((a, b) => b - a)[Math.round(k) - 1] ?? 0,
	};

	/** One raw argument (up to the next , or the closing ) at this depth) — evaluated per item later. */
	const rawArg = (): string => {
		const start = i;
		let depth = 0;
		let quote: string | null = null;
		while (i < src.length) {
			const ch = src[i];
			if (quote) {
				if (ch === quote) quote = null;
				i++;
				continue;
			}
			if (ch === '"' || ch === "'") quote = ch;
			else if (src.startsWith('{{', i)) {
				const end = src.indexOf('}}', i);
				i = end < 0 ? src.length : end + 2;
				continue;
			} else if (ch === '(') depth++;
			else if (ch === ')') {
				if (depth === 0) break;
				depth--;
			} else if (ch === ',' && depth === 0) break;
			i++;
		}
		return src.slice(start, i).trim();
	};
	const LIST_ARGS: Record<string, [number, number]> = { count: [0, 1], sum: [1, 1], avg: [1, 1], lowest: [1, 1], highest: [1, 1], find: [2, 2] };
	const listFunction = (fn: string): Val => {
		if (!eat('(')) fail(`${fn} needs (list, …)`);
		space();
		const name = /^[A-Za-z_]\w*(\.\w+)*/.exec(src.slice(i))?.[0] ?? fail(`${fn} needs a list name first`);
		i += name.length;
		const args: string[] = [];
		while (eat(',')) args.push(rawArg());
		if (!eat(')')) fail('missing )');
		const [lo, hi] = LIST_ARGS[fn];
		if (args.length < lo || args.length > hi) fail(`${fn}(list${fn === 'find' ? ', where, value' : fn === 'count' ? '[, where]' : ', value'}): wrong number of parts`);
		if (args.some((a) => !a)) fail(`${fn}: an empty part`);
		if (!lists || unused) {
			args.forEach((a) => evaluateFormula(a, tokens, undefined, { ...opts, anyKey: true })); // syntax only
			return opts.empty && fn !== 'count' && fn !== 'sum' ? null : 0;
		}
		const items = (own(lists, name) ? lists[name] : isAnswer(name) ? [] : undefined) ?? fail(`unknown list ${name}`);
		const per = (f: string, item: ListItem) => evaluateFormula(f, { ...tokens, ...itemTokens(item) } as FlowTokens, lists, opts);
		switch (fn) {
			case 'count':
				return args[0] ? items.filter((it) => per(args[0], it) !== 0).length : items.length;
			case 'sum':
				return items.reduce((n, it) => n + per(args[0], it), 0);
			case 'avg':
				return items.length ? items.reduce((n, it) => n + per(args[0], it), 0) / items.length : null;
			case 'lowest':
				return items.length ? Math.min(...items.map((it) => per(args[0], it))) : null;
			case 'highest':
				return items.length ? Math.max(...items.map((it) => per(args[0], it))) : null;
			default: {
				const hit = items.find((it) => per(args[0], it) !== 0);
				return hit ? per(args[1], hit) : null;
			}
		}
	};

	const primary = (): Val => {
		space();
		if (eat('(')) {
			const v = ternary();
			if (!eat(')')) fail('missing )');
			return v;
		}
		if (eat('{{')) {
			const end = src.indexOf('}}', i);
			if (end < 0) fail('missing }}');
			const [key, ...others] = src.slice(i, end).split('??').map((part) => part.trim());
			i = end + 2;
			space();
			const goesOn = src.startsWith('??', i);
			let v = keyValue(key, others.length > 0 || goesOn);
			others.forEach((word, n) => (v ??= otherValue(word, n < others.length - 1 || goesOn)));
			return v;
		}
		const quote = src[i];
		if (quote === '"' || quote === "'") {
			const end = src.indexOf(quote, i + 1);
			if (end < 0) fail('missing closing quote');
			const text = src.slice(i + 1, end);
			i = end + 1;
			return text;
		}
		const number = /^\d+(\.\d+)?|^\.\d+/.exec(src.slice(i));
		if (number) {
			i += number[0].length;
			return Number(number[0]);
		}
		const name = IDENT.exec(src.slice(i))?.[0];
		if (name) {
			i += name.length;
			const lower = name.toLowerCase();
			if (lower === 'true' || (lower === 'yes' && !own(tokens, name))) return 1;
			if (lower === 'false' || (lower === 'no' && !own(tokens, name))) return 0;
			if (lower === 'null' || lower === 'undefined') return null;
			space();
			const canMiss = src.startsWith('??', i);
			if (src[i] === '(') {
				const fnName = lower.startsWith('math.') ? lower.slice(5) : lower;
				if (fnName in LIST_ARGS && !lower.startsWith('math.')) return listFunction(fnName);
				const fn = own(FUNCS, fnName) ? FUNCS[fnName] : fail(`unknown function ${name}`);
				eat('(');
				const args = [num(ternary())];
				while (eat(',')) args.push(num(ternary()));
				if (!eat(')')) fail('missing )');
				return fn(...args);
			}
			if (alias && (name === alias || name.startsWith(`${alias}.`) || name.startsWith(`${alias}[`))) {
				if (name === alias) fail(`use ${alias}.<field>`);
				return keyValue(`item${name.slice(alias.length)}`, canMiss);
			}
			return keyValue(name, canMiss);
		}
		return fail(i >= src.length ? 'ends too early' : `unexpected "${src[i]}"`);
	};
	const unary = (): Val => (eat('-') ? -num(unary()) : eat('!') ? Number(!truthy(unary())) : eat('+') ? num(unary()) : primary());
	const product = (): Val => {
		let v = unary();
		for (;;) {
			if (eat('*')) v = num(v) * num(unary());
			else if (eat('/')) {
				const d = num(unary());
				v = d === 0 ? 0 : num(v) / d; // ponytail: x/0 = 0 so a missing count doesn't break a score
			} else if (eat('%')) {
				const d = num(unary());
				v = d === 0 ? 0 : num(v) % d; // the same: going round a list that is empty stays at its start
			}
			else return v;
		}
	};
	const sum = (): Val => {
		let v = product();
		for (;;) {
			if (eat('+')) v = num(v) + num(product());
			else if (eat('-')) v = num(v) - num(product());
			else return v;
		}
	};
	const same = (a: Val, b: Val) =>
		(a ?? '') === (b ?? '') || (typeof a === 'string' || typeof b === 'string' ? oneStage(String(a ?? 0)).toLowerCase() === oneStage(String(b ?? 0)).toLowerCase() : (a ?? 0) === (b ?? 0));
	const compare = (): Val => {
		const v = sum();
		if (eat('===') || eat('==')) return Number(same(v, sum()));
		if (eat('!==') || eat('!=')) return Number(!same(v, sum()));
		if (eat('<=')) return Number(num(v) <= num(sum()));
		if (eat('>=')) return Number(num(v) >= num(sum()));
		if (eat('<')) return Number(num(v) < num(sum()));
		if (eat('>')) return Number(num(v) > num(sum()));
		return v;
	};
	const and = (): Val => {
		let v = compare();
		while (eat('&&')) {
			const right = compare();
			v = Number(truthy(v) && truthy(right));
		}
		return v;
	};
	const or = (): Val => {
		let v = and();
		while (eat('||')) {
			const right = and();
			v = Number(truthy(v) || truthy(right));
		}
		return v;
	};
	const either = (): Val => {
		let v = or();
		while (eat('??')) {
			const before = unused;
			unused ||= v !== null;
			const other = or();
			unused = before;
			v ??= other;
		}
		return v;
	};
	const ternary = (): Val => {
		const c = either();
		if (!eat('?')) return c;
		const a = ternary();
		if (!eat(':')) fail('missing : after ?');
		const b = ternary();
		return truthy(c) ? a : b;
	};

	if (!src) return 0;
	const value = num(ternary());
	space();
	if (i < src.length) fail(`unexpected "${src[i]}"`);
	return Number.isFinite(value) ? value : fail('result is not a number');
}

/** The two ways a formula can go: with every value there (they read as 1), and with those empty that have a ?? behind them. */
const checks = (isKey: (word: string) => boolean): FormulaOptions[] => [{ anyKey: true, isKey }, { anyKey: true, isKey, empty: true }];

/** What is wrong with a formula, or null. `isKey`: is this word behind ?? a value's name? */
export function formulaProblem(formula: string, isKey: (word: string) => boolean = () => false): string | null {
	try {
		for (const check of checks(isKey)) evaluateFormula(formula, {}, undefined, check);
		return null;
	} catch (err) {
		return err instanceof Error ? err.message : String(err);
	}
}

/** Every key a formula reads — {{key}} and JavaScript-style names (item fields as item.<field>). */
export function formulaKeys(formula: string): string[] {
	const collect = new Set<string>();
	for (const check of checks(() => false))
		try {
			evaluateFormula(formula, {}, undefined, { ...check, collect });
		} catch {
			/* reported by formulaProblem */
		}
	return [...collect];
}
