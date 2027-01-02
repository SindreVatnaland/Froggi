import { keyHtml, flowNames, valueClass, wholeFlow } from '../../frontend/src/lib/components/flows/keyText';
import type { Flow, FlowAction, FlowNode, FlowTrigger } from '../../frontend/src/lib/models/types/flow';
import { cardColors, fillBody, fillSql, fillTemplate, SAMPLE_TOKENS, validateFlow, valuesByCard } from '../../frontend/src/lib/utils/flowEngine';
import { keyLabel, stateValues, type ValueGroup } from '../../frontend/src/lib/utils/flowLabels';
import { flattenState, isWholeState, SAMPLE_GAME_STATE } from '../../frontend/src/lib/utils/flowState';
import { wholeValue } from '../../frontend/src/lib/utils/flowWhole';
import { sentValues } from '../../frontend/src/lib/utils/appCall';
import { listTokens, withList } from '../../frontend/src/lib/utils/flowList';

const tokens = flattenState(SAMPLE_GAME_STATE, 'state');
const when = (id: string, data: FlowTrigger): FlowNode => ({ id, kind: 'trigger', position: { x: 0, y: 0 }, data });
const then = (id: string, data: FlowAction): FlowNode => ({ id, kind: 'action', position: { x: 0, y: 0 }, data });
const flow = (nodes: FlowNode[], ...lines: string[]): Flow => ({ id: 'f', name: 'F', enabled: true, nodes, edges: lines.map((line) => { const [source, target, out] = line.split('>'); return { id: line, source, target, ...(out && { sourceHandle: out as 'error' }) }; }) });
const whole = (key: string, from = tokens) => JSON.parse(wholeValue(key, from)!);

describe('a whole structure as one value', () => {
	const groups = (all: ValueGroup[]): ValueGroup[] => all.flatMap((g) => [g, ...groups(g.groups)]);

	it('every heading has one, with exactly its values, and a name', () => {
		const all = groups(stateValues(SAMPLE_GAME_STATE));
		expect(new Set(all.map((g) => g.key)).size).toBe(all.length);
		for (const g of all) {
			const values = groups([g]).flatMap((one) => one.rows).filter((row) => !row.key.startsWith('state.links.'));
			expect([g.name, isWholeState(g.key!), Object.keys(flattenState(whole(g.key!), '')).length]).toEqual([g.name, true, values.length + { 'Stage striking': 1 }[g.name as 'Stage striking'] || values.length]);
			expect(keyLabel(g.key!)).not.toMatch(/state/);
		}
		expect(['state', 'state.game', 'state.players.1', 'state.strike.p2', 'state.me'].map((key) => keyLabel(key))).toEqual(['Everything', 'Game', 'Player 1', 'Player 2 in the set', 'My stats']);
	});

	it('looks like the game state: a list is a list, Player 1 is none', () => {
		expect(whole('state.players.1')).toMatchObject({ name: 'Nova', percent: expect.any(Number), rank: { rank: expect.any(String) } });
		expect(whole('state.game')).toMatchObject({ stage: { name: 'Battlefield' }, match: { gameNumber: 2 }, isTeams: true });
		expect(whole('state.game').match.bestOf).toBeUndefined(); // that is under "Set"
		const everything = whole('state');
		expect([Object.keys(everything.players), Array.isArray(everything.strike.history), everything.startgg.standings.length]).toEqual([['1', '2', '3', '4'], true, 2]);
	});

	it('never has an address of this computer, which go one by one', () => {
		for (const key of ['state', 'state.set', 'state.app']) expect(wholeValue(key, tokens)).not.toMatch(/ts\.net|ngrok|station|links/);
		expect([wholeValue('state.links', tokens), isWholeState('state.links'), wholeValue('shared', { 'shared.goal': 1 })]).toEqual([null, false, null]);
		expect(fillTemplate("{{state.links.players}}", tokens)).toContain('station');
	});

	it('is JSON in JSON outside quotes, and a text inside them', () => {
		const sent = sentValues('{"user": {"name": "No\\"va", "tags": ["a", "b"]}}');
		expect(JSON.parse(fillBody('{"who": {{body.user}}, "text": "{{body.user}}", "all": {{body}}}', sent))).toEqual({ who: { name: 'No"va', tags: ['a', 'b'] }, text: '{"name":"No\\"va","tags":["a","b"]}', all: { user: { name: 'No"va', tags: ['a', 'b'] } } });
		expect(JSON.parse(fillBody('{{state}}', tokens)).stage.name).toBe('Battlefield');
		expect(fillTemplate('{{body.user ?? nobody}} {{body.song ?? nothing}}', sentValues('{"user": null}'))).toBe('nobody nothing');
		expect(JSON.parse(fillBody('{"clips": {{clips}}}', listTokens('clips', [{ score: 3, added: 1 }, { score: 5, added: 2 }]) as never))).toEqual({ clips: [{ score: 3, added: 1 }, { score: 5, added: 2 }] });
		expect(whole('body', sentValues('{"__proto__": {"x": 1}, "a": 1}'))).toMatchObject({ a: 1 });
	});

	it('a list that got shorter in the same run has only what is left', () => {
		const three = listTokens('clips', [{ score: 3 }, { score: 5 }, { score: 8 }]), left = (items: { score: number }[]) => fillTemplate('{{clips ?? none}}', withList(three, 'clips', items));
		expect([left([{ score: 8 }]), left([]), left([{ score: 1 }, { score: 2 }, { score: 3 }, { score: 4 }])]).toEqual(['[{"score":8}]', 'none', '[{"score":1},{"score":2},{"score":3},{"score":4}]']);
	});

	it('is no number and nothing for SQL', () => {
		const one = (data: FlowAction) => validateFlow(flow([when('t', { type: 'gameStart' }), then('a', data)], 't>a'));
		expect(one({ type: 'calculate', key: 'x', formula: '{{state.game}} * 2' })).toEqual(['{{state.game}} is a whole group, and this card needs one value of it']);
		expect(one({ type: 'lookUp', about: 'x', sql: 'SELECT 1 AS n WHERE {{state.players.1}} = 1' } as never).join()).toContain('whole group');
		expect(fillSql('SELECT {{state.game}}', tokens).values).toEqual([null]);
		expect(one({ type: 'notify', message: '{{state.game}}' })).toEqual([]);
	});
});

describe('where a value comes from', () => {
	const f = flow([
		when('game', { type: 'gameEnd' }), when('set', { type: 'setEnd' }), when('app', { type: 'appCall', example: '{"user": {"name": "Nova", "rank": 3}, "song": "Lava"}' }), when('other', { type: 'obsReplaySaved' }),
		then('calc', { type: 'calculate', key: 'total', formula: '1 + 1' }), then('say', { type: 'notify', message: '{{total}}' }), then('last', { type: 'log', message: 'x' }),
	], 'game>calc', 'set>calc', 'app>say', 'calc>say', 'say>last');
	const names = flowNames(f)('say');

	it('each card that makes values has its color, in the order of the cards', () => {
		expect(cardColors(f)).toEqual({ game: 1, set: 2, app: 3, other: 4, calc: 5 });
		expect(cardColors(flow(Array.from({ length: 8 }, (_, i) => when(`t${i}`, { type: 'every', seconds: 60 }))))).toMatchObject({ t5: 6, t6: 1 });
	});
	it('the cards that lead here, the nearest first, with their values', () => {
		expect(valuesByCard(f, 'say').map(({ card }) => card.id)).toEqual(['app', 'calc', 'game', 'set']);
		expect(valuesByCard(flow(f.nodes), 'say').map(({ card }) => card.id)).toEqual(['game', 'set', 'app', 'other']); // nothing leads here yet
	});
	it('a value has the dot of its card, and a globe when it is always there', () => {
		expect(['total', 'method', 'body.user.name', 'body.user', 'state.time.clock', 'shared.goal', 'state'].map((key) => valueClass(names, key))).toEqual(['value value-from from-5', 'value value-from from-1', 'value value-from from-3', 'value value-from from-3', 'value value-from from-always', 'value value-from from-always', 'value value-from from-always']);
		expect(names.from!('score').map(({ text }) => text)).toEqual(['Game ends', 'Set ends']); // either of the two
		expect([names.from!('total')[0].text, names.example!('body.user.rank'), names.example!('body.user'), names.example!('total')]).toEqual(['Calculate "total"', 3, '{"name":"Nova","rank":3}', undefined]);
		expect(keyHtml('{{total}}', names)).toContain('data-value="total"');
		expect(keyHtml('{{total}}', wholeFlow(f))).toContain('from-5');
	});
	it('what another app sends is called as that app calls it, also typed without "body"', () => {
		expect([names.label('body.user.name'), names.label('body'), names.keyOf!('user.name'), names.asSent!('user.nmae'), names.asSent!('user nmae')]).toEqual(['user.name', 'Everything it sent', 'body.user.name', 'body.user.nmae', undefined]);
		expect(['body.user.name', 'body.user', 'body.user.nmae', 'total'].map((key) => names.isNotInExample!(key))).toEqual([false, false, true, false]);
		expect([names.about('body.user.name'), names.about('body.user')]).toEqual(['A field in what the other app sent', 'Everything in user, as JSON']);
		expect(SAMPLE_TOKENS['body.user']).toBe('Nova');
	});
});
