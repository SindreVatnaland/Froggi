import { flowNames, keyHtml, keyWords, PLAIN_NAMES } from '../../frontend/src/lib/components/flows/keyText';
import { describe as cardText } from '../../frontend/src/lib/components/flows/flowOptions';
import { compareValues, SAMPLE_TOKENS, TRIGGER_TOKENS, triggersBefore } from '../../frontend/src/lib/utils/flowEngine';
import { actionSchema, inShort, KEY_INFO, RUN_KEY_INFO, STRIKE_STATE_INFO, triggerSchema } from '../../frontend/src/lib/utils/flowKeys';
import { keyLabel, showValue, stateValues, triggerValues, type ValueGroup } from '../../frontend/src/lib/utils/flowLabels';
import { flattenState, SAMPLE_GAME_STATE } from '../../frontend/src/lib/utils/flowState';
import type { Flow, FlowNode, FlowTrigger } from '../../frontend/src/lib/models/types/flow';

type T = FlowTrigger['type'];
const TRIGGERS = Object.keys(TRIGGER_TOKENS) as T[];
const state = flattenState(SAMPLE_GAME_STATE, 'state');
const twice = (all: string[]) => [...new Set(all.filter((x, i) => all.indexOf(x) !== i))];
const node = (id: string, kind: FlowNode['kind'], data: object) => ({ id, kind, position: { x: 0, y: 0 }, data }) as FlowNode;
const line = (source: string, target: string) => ({ id: `${source}-${target}`, source, target });

describe('plain names for the values of flows', () => {
	it('every value has a name of its own', () => {
		for (const t of TRIGGERS) {
			const names = TRIGGER_TOKENS[t].map((key) => keyLabel(key, [t]));
			expect([t, TRIGGER_TOKENS[t].filter((key, i) => names[i] === key), twice(names)]).toEqual([t, [], []]);
		}
		const names = Object.keys(state).map((key) => keyLabel(key));
		expect(Object.keys(state).filter((key, i) => names[i] === key || /[{}$@#]|\bundefined\b/.test(names[i]))).toEqual([]);
		expect(twice(names)).toEqual([]);
		expect(Object.keys(RUN_KEY_INFO).filter((key) => keyLabel(key) === key)).toEqual([]);
	});

	it('a value of a When card only shares a name with the game state when it is the same value', () => {
		const same: Record<string, string> = { mode: 'state.mode', isTeams: 'state.isTeams', bestOf: 'state.match.bestOf', gameNumber: 'state.match.gameNumber', p1Name: 'state.strike.p1.name', p2Name: 'state.strike.p2.name', phase: 'state.strike.phase', ruleset: 'state.format' };
		const byName = new Map(Object.keys(state).map((key) => [keyLabel(key), key]));
		const mixed = TRIGGERS.flatMap((t) => TRIGGER_TOKENS[t].map((key) => [key, byName.get(keyLabel(key, [t]))])).filter(([key, other]) => other && other !== same[key!] && other !== `state.${key}`);
		expect(mixed).toEqual([]);
	});

	it('yes / no values read as a question', () => {
		const question = /^(Is|Did|Was|Can) /;
		const wrong = [...TRIGGERS.flatMap((t) => triggerSchema(t, SAMPLE_TOKENS).map((r) => [r.key, r.label, r.example] as const)), ...Object.entries(state).map(([key, value]) => [key, keyLabel(key), value] as const)]
			.filter(([, label, value]) => (typeof value === 'boolean') !== question.test(label) && value !== null);
		expect(wrong).toEqual([]);
	});

	it('says whose it is: per When card, the plain word when they disagree', () => {
		expect(keyLabel('playerName', ['damageTaken'])).toBe('Player name');
		expect(keyLabel('playerName', ['sequence'])).toBe('Attacker name');
		expect(keyLabel('playerName', ['sequence', 'damageTaken'])).toBe('Player name');
		expect(keyLabel('playerName')).toBe('Player name');
		expect(keyLabel('stocksLeft', ['gameEnd'])).toBe('Stocks left'); // its When card isn't in the flow any more
		expect(['state.players.1.percent', 'state.players.3.rank.rating', 'state.teams.2.score', 'state.strike.stages.dreamLand.isBanned', 'state.strike.history.12.name', 'state.startgg.standings.8.name', 'state.startgg.set.earlier.1.score.2'].map((k) => keyLabel(k))).toEqual([
			'Player 1 percent', 'Player 3 rating', 'Team 2 score', 'Is Dream Land banned', 'Who made choice 12', 'Top 8 name', 'Earlier set 1, Player 2 score',
		]);
	});

	it("the flow's own values and unknown ones stay as they were typed", () => {
		const own = ['clips', 'damage'];
		expect(['damage', 'clips', 'clips.count', 'clips.1.score', 'clips[0].score', 'clips[-1].score', 'clips[-2].id', 'clips[i].seconds', 'clips.last.file'].map((k) => keyLabel(k, ['damageTaken'], own))).toEqual([
			'damage', 'clips', 'How many in clips', 'Number 1 in clips: score', 'Number 1 in clips: score', 'Last in clips: score', 'Number 2 from the end of clips: id', 'clips at i: seconds', 'Last in clips: file',
		]);
		expect(['item.score', 'item.added', 'secret.homey', 'playrName', 'state.players.1.percnt', 'state'].map((k) => keyLabel(k))).toEqual(['Item score', 'When it was added', 'homey', 'playrName', 'state.players.1.percnt', 'Everything']);
	});

	it('what people read about a value is one short sentence without code', () => {
		const all = [...Object.values(KEY_INFO).flatMap((keys) => Object.values(keys)), ...Object.values(RUN_KEY_INFO), ...Object.values(STRIKE_STATE_INFO), ...actionSchema({ type: 'list', key: 'clips' }).map((r) => r.meaning)].map(inShort);
		// p1, p2 and no_contest are what "Compare values" needs: a value's words come first.
		expect(all.filter((text) => !text || text.split(' ').length > 14 || /[{}_=|]|true|false/.test(text.replace(/\bno_contest\b/, '')))).toEqual([]);
		const first = (type: keyof typeof KEY_INFO, key: string) => inShort(KEY_INFO[type][key]);
		for (const word of ['game', 'time', 'no_contest', 'resolved']) expect(first('gameEnd', 'method')).toContain(word);
		for (const word of ['neutral-win', 'counter-attack', 'trade']) expect(first('sequence', 'openingType')).toContain(word);
		for (const word of ['available', 'locked', 'struck', 'banned', 'dsr', 'picked']) expect(inShort(STRIKE_STATE_INFO['state.strike.stages.<stage>.status'])).toContain(word);
		expect(inShort('Percent taken in this hit. E.g. 14.2.')).toBe('Percent taken in this hit');
	});

	it('"Insert a value" has the whole game state in groups, and says what is in them', () => {
		const groups = stateValues(SAMPLE_GAME_STATE);
		const rows = (list: ValueGroup[]): string[] => list.flatMap((g) => [...g.rows.map((r) => r.key), ...rows(g.groups)]);
		expect(rows(groups).sort()).toEqual(Object.keys(state).sort());
		expect(groups.map((g) => g.name)).toEqual(['Player 1', 'Player 2', 'Doubles', 'Game', 'Set', 'Stage striking', 'Bingo and Iron Man', 'start.gg', 'Last game', 'Date and time', 'Froggi and OBS', 'My stats']);
		expect(groups.slice(0, 2).map((g) => g.hint)).toEqual(['Nova', 'Kite']);
		expect(groups[0].rows.slice(0, 4).map((r) => [r.name, r.label])).toEqual([['Name', 'Player 1 name'], ['Character', 'Player 1 character'], ['Percent', 'Player 1 percent'], ['Stocks left', 'Player 1 stocks left']]);
		// A game with other players than the example: what is empty now is there too.
		const now = stateValues({ ...SAMPLE_GAME_STATE, players: { 1: { ...SAMPLE_GAME_STATE.players[1], name: 'Cody' } }, strike: null, startgg: null });
		expect([now[0].hint, now[1].rows[0].value, rows(now).length]).toEqual(['Cody', null, Object.keys(state).length]);
	});

	it('a When card shows its first values, the rest folds out', () => {
		const long = triggerValues(triggerSchema('sequence', SAMPLE_TOKENS));
		expect([long.rows.length, long.groups[0].name, long.rows.length + long.groups[0].rows.length]).toEqual([8, 'More', TRIGGER_TOKENS.sequence.length]);
		expect(triggerValues(triggerSchema('damageTaken', SAMPLE_TOKENS))).toMatchObject({ rows: [{ name: 'Player name', value: 'Nova' }, { name: 'Percent' }, { name: 'Damage' }, { name: 'Player' }, { name: 'Is it you', value: true }], groups: [] });
		expect(triggerValues(triggerSchema('gameStart', SAMPLE_TOKENS)).rows.filter((r) => r.key.includes('.'))).toEqual([]); // the players are under "The game now"
		expect([true, false, null, '', 0, 87.5].map(showValue)).toEqual(['yes', 'no', 'empty', 'empty', '0', '87.5']);
	});

	it('a card names its values after the When cards that lead to it', () => {
		const flow = {
			nodes: [node('hit', 'trigger', { type: 'damageTaken' }), node('punish', 'trigger', { type: 'sequence' }), node('sum', 'action', { type: 'calculate', key: 'total', formula: '{{damage}}' }), node('say', 'action', { type: 'notify', message: '' }), node('send', 'action', { type: 'httpPost', url: '' }), node('new', 'action', { type: 'log', message: '' })],
			edges: [line('punish', 'sum'), line('sum', 'say'), line('say', 'sum'), line('hit', 'send')],
		} as Pick<Flow, 'nodes' | 'edges'>;
		expect([triggersBefore(flow, 'say'), triggersBefore(flow, 'send'), triggersBefore(flow, 'new')]).toEqual([['sequence'], ['damageTaken'], ['damageTaken', 'sequence']]);
		const names = flowNames(flow);
		expect([names('say').label('damage'), names('send').label('damage'), names('new').label('damage'), names('say').label('total')]).toEqual(['Damage dealt', 'Damage', 'Damage', 'total']);
		expect([names('say').known('secret.homey'), names('send').known('secret.homey'), names('say').known('percent'), names('say').known('rank')]).toEqual([false, true, true, false]);
		expect(names('say').about('total')).toBe('The result of this formula');
		// A typed name is the value that is offered under Insert there: also on a card nothing leads to yet.
		expect(['say', 'send', 'new'].map((id) => ['Percent', 'damage', 'Player 1 percent', 'Total', 'Nobody'].map((name) => names(id).keyOf!(name)))).toEqual([
			[undefined, undefined, 'state.players.1.percent', 'total', undefined], ['percent', 'damage', 'state.players.1.percent', undefined, undefined], ['percent', 'damage', 'state.players.1.percent', undefined, undefined],
		]);
		const odd = { nodes: [node('a', 'action', { type: 'calculate', key: 'constructor', formula: '1' }), node('b', 'action', { type: 'log', message: '' })], edges: [line('a', 'b')] } as Pick<Flow, 'nodes' | 'edges'>;
		expect([flowNames(odd)('b').about('constructor'), flowNames(odd)('b').about('toString')]).toEqual(['The result of this formula', '']);
	});

	it('shows a text with its values as labels, and nothing of the text as HTML', () => {
		expect(keyHtml('<b>{{ playerName }}</b> "{{secret.homey}}"')).toBe(
			'&lt;b&gt;<span class="value">Player name</span>&lt;/b&gt; &quot;<span class="value value-secret" title="A stored password, token or address">homey</span>&quot;',
		);
		expect(keyHtml('{{x}}', { ...PLAIN_NAMES, label: () => '<i>', known: () => false })).toContain('value-unknown">&lt;i&gt;<');
		expect(keyHtml('at {{x}}%, {{x}} %')).toBe('at <span class="whitespace-nowrap"><span class="value">x</span>%,</span> <span class="value">x</span> %');
		// In a field a label is a button that knows its key.
		expect(keyHtml('{{x}}"', { ...PLAIN_NAMES, label: () => '"<i>' }, true)).toBe('<input type="button" tabindex="-1" class="value" data-key="x" value="&quot;&lt;i&gt;">&quot;');
		// What it uses while it is empty.
		expect([keyWords('{{percent ?? 0}}% {{playerName??a <b>}} {{percent ??}}'), keyHtml('{{playerName ?? <b>}}!')]).toEqual([
			'Percent, or 0% Player name, or a <b> Percent, or nothing', '<span class="whitespace-nowrap"><span class="value">Player name, or &lt;b&gt;</span>!</span>',
		]);
		expect(keyHtml('{{ percent??"0" }} {{x}}', PLAIN_NAMES, true)).toMatch(/^<input [^>]*data-key="percent \?\? &quot;0&quot;" value="Percent, or &quot;0&quot;"> <input [^>]*data-key="x" value="x">$/);
		expect([keyHtml(undefined), keyHtml('{{not a key}} {{}}'), keyWords('Unknown value: {{state.players.1.percent}}')]).toEqual(['', '{{not a key}} {{}}', 'Unknown value: Player 1 percent']);
	});

	it('card texts read like a sentence', () => {
		const say = (kind: FlowNode['kind'], data: object) => keyWords(cardText(node('x', kind, data)));
		expect([
			say('condition', { type: 'compare', left: '{{didKill}}', op: '==', right: 'true' }),
			say('condition', { type: 'compare', left: '{{state.players.1.percent}}', op: '>=', right: '100' }),
			say('condition', { type: 'compare', left: '{{state.links.players}}', op: '!=', right: '' }),
			say('condition', { type: 'compare', left: '', op: '>', right: '' }),
			say('condition', { type: 'playerStocks', player: 'current', compare: '==', value: 1 }),
			say('trigger', { type: 'damageTaken', player: 'any', minDamage: 0 }),
			say('action', { type: 'httpPost', method: 'POST', url: '{{secret.discord_alerts}}' }),
			say('action', { type: 'httpPost', url: 'https://{{secret.homey}}.example.com/very/private' }),
			say('action', { type: 'httpPost', url: 'https://' }),
			say('action', { type: 'list', key: 'clips', op: 'sort', formula: '{{item.score}}', order: 'high' }),
			say('trigger', { type: 'sequence', kind: 'punish', player: 'any' }),
			say('condition', { type: 'playerPercent', player: 'p1', compare: '>=', value: 100 }),
			say('trigger', { type: 'sceneChange', scene: 'inGame' }),
			say('action', { type: 'setScene', scene: 'postSet' }),
			say('action', { type: 'obsVolume', inputName: 'Music', volume: 0.5 }),
		]).toEqual([
			'If Did it kill is yes', 'If Player 1 percent ≥ 100', "If Players' link is not empty", 'If … > …', 'Your stocks = 1', 'Any player takes damage', 'POST discord_alerts', 'POST homey.example.com', 'POST …', 'clips: sort by Item score, highest first',
			"Any player's punish ends", "Player 1's percent ≥ 100", 'Froggi scene changes to In game', 'Set Froggi scene to Post set', 'Set volume of "Music" to 50%',
		]);
	});

	it('yes and no can be compared with a true / false value', () => {
		expect([compareValues('true', '==', 'yes'), compareValues('false', '==', 'No'), compareValues('true', '!=', 'no'), compareValues('yes', '==', 'true'), compareValues('true', '==', 'no')]).toEqual([true, true, true, true, false]);
		// Between other texts they are only words.
		expect([compareValues('yes', '==', 'yes'), compareValues('yes', '==', 'no'), compareValues('Yes!', '==', 'true')]).toEqual([true, false, false]);
	});
});
