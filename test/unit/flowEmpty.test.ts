import type { Flow, FlowNode } from '../../frontend/src/lib/models/types/flow';
import { STRIKE_EVENTS, WHEN } from '../../frontend/src/lib/components/flows/flowOptions';
import { flowNames } from '../../frontend/src/lib/components/flows/keyText';
import { alwaysEmpty } from '../../frontend/src/lib/utils/flowEmpty';

const node = (id: string, data: unknown, kind: FlowNode['kind'] = id[0] === 't' ? 'trigger' : id[0] === 'q' ? 'condition' : 'action') => ({ id, kind, position: { x: 0, y: 0 }, data }) as FlowNode;
/** Cards in a row, each with a line to the next one, and "x" at the end: what it reads is asked for. */
const row = (...cards: FlowNode[]): Flow => {
	const nodes = [...cards, node('x', { type: 'log', message: 'x' })];
	return { id: 'f', name: 'F', enabled: true, nodes, edges: nodes.slice(1).map((n, i) => ({ id: n.id, source: nodes[i].id, target: n.id })) };
};
const strike = (event?: string, id = 't') => node(id, { type: 'strikeAction', event });
const percent = 'state.players.1.percent';
const why = (flow: Flow, key = percent, id = 'x') => alwaysEmpty(flow, id, key)?.works;

describe('a value that is always empty at the card that reads it', () => {
	it('at each When card: only the ones Froggi knows', () => {
		const at = (key: string) => WHEN.flatMap(({ name, events }) => events.flatMap(({ label, make }) => (why(row(node('t', make())), key) ? [`${name}: ${label}`] : [])));
		const choices = STRIKE_EVENTS.filter(({ value }) => !['all', 'change'].includes(value)).map(({ label }) => `Stage striking: ${label}`);
		for (const key of [percent, 'state.players.2.stocks', 'state.teams.1.percent', 'state.odds.game.2', 'state.odds.secondsLeft']) expect([key, at(key).sort()]).toEqual([key, ['Dolphin: Connects', ...choices].sort()]);
		expect(at('character')).toEqual(STRIKE_EVENTS.filter(({ value }) => !['any', 'all', 'character'].includes(value)).map(({ label }) => `Stage striking: ${label}`));
		expect(at('rps')).toHaveLength(7);
		expect(at('stage')).toEqual(['Stage striking: RPS picked', 'Stage striking: Strike order chosen', 'Stage striking: Character picked', 'Stage striking: Result, new set or another change']);
		expect([at('path'), at('fileName')]).toEqual([['OBS: Recording starts'], ['OBS: Recording starts']]);
		// There outside of a game too, or at least sometimes.
		for (const key of ['state.players.1.name', 'state.players.1.rank.rating', 'state.odds.set.1', 'state.set.isActive', 'state', 'playerName', 'event', 'state.players.1.percents']) expect([key, at(key)]).toEqual([key, []]);
	});

	it('what works instead is a When card of that name, and has the value', () => {
		const names = WHEN.flatMap(({ events }) => events.map(({ label, make }) => [label, make()] as const));
		for (const [key, flow] of [[percent, row(strike())], ['character', row(strike('strike'))], ['rps', row(strike('strike'))], ['stage', row(strike('rps'))], ['path', row(node('t', { type: 'obsRecord', active: true }))]] as const) {
			const works = names.find(([label]) => label === why(flow, key))!;
			expect([key, works && why(row(node('t', works[1])), key)]).toEqual([key, undefined]);
		}
	});

	it('also behind an And and a card that is through at once; not behind one that takes time', () => {
		const and = node('q', { type: 'gameFormat', format: 'singles' });
		expect(why(row(strike(), and, node('a', { type: 'notify', message: 'Hi' })))).toBe('Takes damage');
		expect(why(row(strike(), and), percent, 'q')).toBe('Takes damage');
		for (const waits of [{ type: 'timer', key: 'x', seconds: 60 }, { type: 'httpPost', url: 'https://nova.example', body: 'trigger' }, { type: 'askAi', question: '?', fields: [] }]) expect(why(row(strike(), node('a', waits), and))).toBe(undefined);
	});

	it('only when it is so at every When card that leads there', () => {
		const two = (other: unknown) => { const flow = row(strike()); return { ...flow, nodes: [...flow.nodes, node('t2', other)], edges: [...flow.edges, { id: 'e2', source: 't2', target: 'x' }] }; };
		expect([why(two({ type: 'dolphinConnection', connected: true })), why(two({ type: 'damageTaken' }))]).toEqual(['Takes damage', undefined]);
		const alone = row(strike());
		expect(why({ ...alone, edges: [] })).toBe(undefined); // nothing leads there yet
	});

	it('not for a text that is kept up to date, and not for a value of the flow\'s own with that name', () => {
		const live = (isLive: boolean) => why({ ...row(strike()), nodes: [strike(), node('x', { type: 'setText', key: 'hp', text: `{{${percent}}}`, isLive })] });
		expect([live(true), live(false)]).toEqual([undefined, 'Takes damage']);
		expect(why(row(strike('strike'), node('a', { type: 'calculate', key: 'character', formula: '1' })), 'character')).toBe(undefined);
	});

	it('the field hears it from the card\'s names', () => {
		const { label, empty } = flowNames(row(strike()))('x');
		expect(empty!(percent)).toEqual({ why: 'no game runs then', works: 'Takes damage' }); // and nothing of the table: the field spreads it
		expect(`${label(percent)} is always empty here: ${empty!(percent)!.why}. "${empty!(percent)!.works}" would work.`).toBe('Player 1 percent is always empty here: no game runs then. "Takes damage" would work.');
	});
});
