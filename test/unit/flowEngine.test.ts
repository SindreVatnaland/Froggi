import fs from 'fs';
import path from 'path';
import { actionsToRun, CARDS, keyOrigins, keysBefore, knownKeyCheck, listShown, listsOf, ownNames, stepsAfter, stepsToRun, compareValues, conditionPasses, fillBody, fillTemplate, flowForImport, flowForSharing, migrateFlow, prettifyTemplate, triggerMatches, validateFlow } from '../../frontend/src/lib/utils/flowEngine';
import type { Flow, FlowAction, FlowContext, FlowEventWithTokens } from '../../frontend/src/lib/models/types/flow';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';
import { DEMO_FLOWS } from '../../frontend/src/lib/content/demoFlows';
import { HIGHLIGHTS_FLOW as FROM_REPLAYS, HIGHLIGHTS_WITH_CLIPS as HIGHLIGHTS_FLOW } from '../../frontend/src/lib/content/highlightsFlow';
import { SCENE_SWITCHING_FLOW, upgradeSceneFlow } from '../../frontend/src/lib/content/sceneFlow';
import { flowProblems } from '../../frontend/src/lib/utils/flowProblems';
import { cardAt, cardName, describe as describeCard, SOURCES } from '../../frontend/src/lib/components/flows/flowOptions';
import { flowNames, keyWords } from '../../frontend/src/lib/components/flows/keyText';

/** The 88 cards Froggi came with up to beta.105: whoever had them on keeps them. */
const OLD_HIGHLIGHTS = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'test/fixtures/highlights-beta105.json'), 'utf8')) as Flow;

const ctx = (over: Partial<FlowContext> = {}): FlowContext => ({
	scene: LiveStatsScene.InGame,
	mode: 'local',
	isTeams: false,
	players: [{ stocks: 2, percent: 80 }, { stocks: 4, percent: 10 }],
	currentPlayerSlot: 0,
	strikePhase: undefined,
	...over,
});

// When I take ≥ 20 damage AND I'm on my last 2 stocks → POST + switch scene
const flow = (over: Partial<Flow> = {}): Flow => ({
	id: 'f1',
	name: 'Lights on big hits',
	enabled: true,
	nodes: [
		{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'damageTaken', player: 'current', minDamage: 20 } },
		{ id: 'c', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'playerStocks', player: 'current', compare: '<=', value: 2 } },
		{ id: 'a1', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'httpPost', url: 'http://homey.local/flash', body: 'trigger' } },
		{ id: 'a2', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'obsScene', sceneName: 'Close-up' } },
	],
	edges: [
		{ id: 'e1', source: 't', target: 'c' },
		{ id: 'e2', source: 'c', target: 'a1' },
		{ id: 'e3', source: 'c', target: 'a2' }, // both from the condition (a card after a web request waits for its result)
	],
	...over,
});

const hit = (damage: number, isCurrentPlayer = true) => ({ type: 'damageTaken' as const, player: 1 as const, isCurrentPlayer, damage });

describe('flow engine', () => {
	it('runs every action on a passing path', () => {
		expect(actionsToRun(flow(), hit(25), ctx()).map((a) => a.type)).toEqual(['httpPost', 'obsScene']);
	});

	it('stops at a failing condition', () => {
		expect(actionsToRun(flow(), hit(25), ctx({ players: [{ stocks: 4, percent: 0 }, { stocks: 4, percent: 0 }] }))).toEqual([]);
	});

	it('trigger options: player and minimum damage', () => {
		expect(actionsToRun(flow(), hit(10), ctx())).toEqual([]);
		expect(actionsToRun(flow(), hit(25, false), ctx())).toEqual([]);
	});

	it('legacy flow format migrates to a "Game format is" condition after the trigger; disabled flows never run', () => {
		const singles = migrateFlow(flow({ format: 'singles' }));
		expect(singles.format).toBeUndefined();
		expect(singles.nodes.find((n) => n.id === 'format-t')?.data).toEqual({ type: 'gameFormat', format: 'singles' });
		expect(singles.edges).toEqual(expect.arrayContaining([expect.objectContaining({ source: 't', target: 'format-t' }), expect.objectContaining({ source: 'format-t', target: 'c' })]));
		expect(actionsToRun(singles, hit(25), ctx({ isTeams: true }))).toEqual([]);
		expect(actionsToRun(singles, hit(25), ctx())).toHaveLength(2);
		const doubles = migrateFlow(flow({ format: 'doubles' }));
		expect(actionsToRun(doubles, hit(25), ctx())).toEqual([]);
		expect(actionsToRun(doubles, hit(25), ctx({ isTeams: true }))).toHaveLength(2);
		expect(migrateFlow(flow({ format: 'any' })).nodes).toHaveLength(4);
		expect(flowForImport(flow({ format: 'doubles' }), [], () => 'x').nodes).toHaveLength(5);
		expect(actionsToRun(flow({ enabled: false }), hit(25), ctx())).toEqual([]);
	});

	it('compare condition: numbers as numbers, else text; keys filled from trigger + state', () => {
		expect(compareValues('9', '<', '10')).toBe(true); // not text order
		expect(compareValues('Fox', '==', 'fox')).toBe(true);
		// A time and a date compare as they are read, also a time typed without its zero.
		expect([compareValues('13:05', '>', '9:00'), compareValues('09:30', '<', '9:45'), compareValues('09:00', '==', '9:00'), compareValues('2026-12-26', '>', '2026-09-30')]).toEqual([true, true, true, true]);
		expect([compareValues('2026-12-26 13:05', '>', '2026-12-26 9:00'), compareValues('2026-12-26', '>=', '2026-12-6'), compareValues('00:05', '<', '0:10')]).toEqual([true, true, true]);
		expect(compareValues('Battlefield', 'contains', 'field')).toBe(true);
		expect(compareValues('', '>=', '0')).toBe(false); // empty is text, '' < '0'
		const c = { type: 'compare' as const, left: '{{state.players.1.percent}}', op: '>=' as const, right: '100' };
		expect(conditionPasses(c, ctx(), { 'state.players.1.percent': 120.5 })).toBe(true);
		expect(conditionPasses(c, ctx(), { 'state.players.1.percent': 99 })).toBe(false);
		expect(conditionPasses(c, ctx(), {})).toBe(false);
		const f = flow();
		f.nodes.splice(1, 1, { id: 'c', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'compare', left: '{{playerName}}', op: '==', right: 'Mango' } });
		expect(actionsToRun(f, { ...hit(25), tokens: { playerName: 'mango' } }, ctx())).toHaveLength(2);
		expect(actionsToRun(f, { ...hit(25), tokens: { playerName: 'Zain' } }, ctx())).toEqual([]);
	});

	it('game format condition', () => {
		expect(conditionPasses({ type: 'gameFormat', format: 'doubles' }, ctx({ isTeams: true }))).toBe(true);
		expect(conditionPasses({ type: 'gameFormat', format: 'doubles' }, ctx())).toBe(false);
	});

	it('controller combo matches when every chosen button is held', () => {
		const t = { type: 'controllerCombo' as const, buttons: { isLPressed: true, isRPressed: true } };
		expect(triggerMatches(t, { type: 'controllerCombo', buttons: { isLPressed: true, isRPressed: true, isAPressed: true } })).toBe(true);
		expect(triggerMatches(t, { type: 'controllerCombo', buttons: { isLPressed: true } })).toBe(false);
		expect(triggerMatches({ type: 'controllerCombo', buttons: {} }, { type: 'controllerCombo', buttons: { isAPressed: true } })).toBe(false);
	});

	it('scene and strike triggers with and without a filter', () => {
		expect(triggerMatches({ type: 'sceneChange' }, { type: 'sceneChange', scene: LiveStatsScene.Menu })).toBe(true);
		expect(triggerMatches({ type: 'sceneChange', scene: LiveStatsScene.PostGame }, { type: 'sceneChange', scene: LiveStatsScene.Menu })).toBe(false);
		const strike = (event: string) => ({ type: 'strikeAction', event } as FlowEventWithTokens);
		expect(triggerMatches({ type: 'strikeAction', event: 'ban' }, strike('ban'))).toBe(true);
		expect(triggerMatches({ type: 'strikeAction', event: 'ban' }, strike('pick'))).toBe(false);
		// "Any player choice" (any / unset) skips other changes; "Any change" (all) takes everything
		expect(triggerMatches({ type: 'strikeAction' }, strike('pick'))).toBe(true);
		expect(triggerMatches({ type: 'strikeAction', event: 'any' }, strike('change'))).toBe(false);
		expect(triggerMatches({ type: 'strikeAction', event: 'all' }, strike('change'))).toBe(true);
		// the old "whose turn (any change)" trigger becomes Stage Striking
		const old = { id: 'o', name: 'old', enabled: true, nodes: [{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'strikeChange', action: 'ban' } }, { id: 'u', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'strikeChange' } }], edges: [] } as unknown as Flow;
		expect(migrateFlow(old).nodes.map((n) => n.data)).toEqual([{ type: 'strikeAction', event: 'ban' }, { type: 'strikeAction', event: 'all' }]);
	});

	it('conditions: game mode, scene, percent', () => {
		expect(conditionPasses({ type: 'gameMode', modes: ['ranked', 'unranked'] }, ctx())).toBe(false);
		expect(conditionPasses({ type: 'scene', scene: LiveStatsScene.InGame }, ctx())).toBe(true);
		expect(conditionPasses({ type: 'playerPercent', player: 'p2', compare: '>=', value: 50 }, ctx())).toBe(false);
		expect(conditionPasses({ type: 'playerStocks', player: 'current', compare: '==', value: 2 }, ctx({ currentPlayerSlot: undefined }))).toBe(false);
	});

	it('validation', () => {
		expect(validateFlow(flow())).toEqual([]);
		expect(validateFlow(flow({ nodes: [], edges: [] }))).toEqual(expect.arrayContaining(['Add a When card']));
		const bad = flow();
		bad.edges.push({ id: 'x', source: 'a2', target: 't' });
		expect(validateFlow(bad)).toContain('Nothing can lead into a When card');
	});

	it('a result start.gg has late, when the next set is on: only a card that says so runs, one that stops a recording does not', () => {
		const card = (late?: boolean) => ({ type: 'resultConfirmed' as const, late });
		const runs = (late: boolean) => [card(), card(true)].map((trigger) => triggerMatches(trigger, { type: 'resultConfirmed', late }));
		expect([runs(false), runs(true)]).toEqual([[true, true], [false, true]]);
	});

	it('a match on start.gg: what happens to it, and which one it is', () => {
		const about = (isMine: boolean, isHere: boolean, late = false) => ({ type: 'startggMatch' as const, what: 'finished' as const, isMine, isHere, late });
		const runs = (event: ReturnType<typeof about>) => [{}, { late: true }, { which: 'station' as const }, { which: 'all' as const }].map((more) => triggerMatches({ type: 'startggMatch', what: 'finished', ...more }, event));
		expect([runs(about(true, true)), runs(about(true, true, true)), runs(about(false, true)), runs(about(false, false))]).toEqual([[true, true, true, true], [false, true, true, true], [false, false, true, true], [false, false, false, true]]);
		expect([triggerMatches({ type: 'startggMatch', what: 'any' }, about(true, true)), triggerMatches({ type: 'startggMatch', what: 'called' }, about(true, true))]).toEqual([true, false]);
	});

	it('a card or a scene somebody made up is a problem that names the real ones', () => {
		const made = (kind: 'trigger' | 'condition' | 'action', data: object) => validateFlow(flow({ nodes: [...flow().nodes, { id: 'x', kind, position: { x: 0, y: 0 }, data } as never] }));
		expect(made('trigger', { type: 'resultConfirm' })).toEqual([expect.stringMatching(/^There is no When card "resultConfirm"\. There are: .*resultConfirmed/)]);
		expect(made('condition', { type: 'toString' })).toEqual([expect.stringMatching(/^There is no And card "toString"/)]);
		expect(made('action', { type: 'overlayScreenshot' })).toEqual([expect.stringMatching(/^There is no Then card "overlayScreenshot"\. There are: .*overlayPicture/)]);
		expect(made('action', { type: 'overlayPicture', overlay: 'x', scene: 'PostSet' })).toEqual([expect.stringMatching(/^There is no scene "PostSet"\. There are: .*postSet/)]);
		expect(made('action', { type: 'overlayPicture', overlay: 'x', scene: 'postSet' })).toEqual([]);
		// An AI writes true instead of "true".
		expect(made('condition', { type: 'compare', left: '{{state.set.isComplete}}', op: '==', right: true })).toEqual([]);
		expect(conditionPasses({ type: 'compare', left: '{{newSet}}', op: '==', right: true as never }, ctx(), { newSet: true })).toBe(true);
	});

	it('a card for every source: each event is found again on its own card, and no type is left out', () => {
		for (const kind of ['trigger', 'condition', 'action'] as const) {
			for (const source of SOURCES[kind]) for (const event of source.events) expect([source.name, event.label, cardAt(kind, event.make())]).toEqual([source.name, event.label, { source, event }]);
			const offered = new Set(SOURCES[kind].flatMap((source) => source.events.map((event) => event.type)));
			expect([kind, Object.keys(CARDS[kind]).filter((type) => !offered.has(type))]).toEqual([kind, []]);
			for (const type of Object.keys(CARDS[kind])) expect([type, !!cardAt(kind, { type })]).toEqual([type, true]); // an old one without its settings too
			expect([kind, SOURCES[kind].length]).toEqual([kind, { trigger: 12, condition: 6, action: 10 }[kind]]);
		}
		expect([cardName('action', { type: 'obsSaveReplay' }), cardName('action', { type: 'calculate' }), cardName('action', { type: 'httpPost' }), cardName('trigger', { type: 'gameStart' })]).toEqual(['OBS: Save replay', 'Calculate', 'Web request', 'Game: Starts']);
	});

	it('a combo that reaches N hits, a new rank, and what OBS does', () => {
		const combo = { type: 'comboHits' as const, player: 1 as const, isCurrentPlayer: false, hits: 3 };
		expect([{}, { player: 'current' as const }, { player: 'p1' as const }].map((who) => triggerMatches({ type: 'comboHits', hits: 3, ...who }, combo))).toEqual([true, false, true]);
		expect(triggerMatches({ type: 'comboHits', hits: 4 }, combo)).toBe(false);
		expect([undefined, 'up' as const, 'down' as const].map((direction) => triggerMatches({ type: 'rankChange', direction }, { type: 'rankChange', direction: 'up' }))).toEqual([true, true, false]);
		expect(['', 'Game', 'Break'].map((sceneName) => triggerMatches({ type: 'obsSceneChange', sceneName }, { type: 'obsSceneChange', sceneName: 'Game' }))).toEqual([true, true, false]);
		expect([true, false].map((active) => triggerMatches({ type: 'obsStream', active }, { type: 'obsStream', active: true }))).toEqual([true, false]);
		expect(triggerMatches({ type: 'obsRecord', active: true }, { type: 'obsStream', active: true })).toBe(false);
	});

	it('OBS conditions', () => {
		expect(conditionPasses({ type: 'obsScene', sceneName: 'Game' }, ctx({ obsScene: 'Game' }))).toBe(true);
		expect(conditionPasses({ type: 'obsScene', sceneName: 'Game' }, ctx({ obsScene: 'Menu' }))).toBe(false);
		expect(conditionPasses({ type: 'obsReplayBuffer', active: true }, ctx({ replayBufferActive: false }))).toBe(false);
	});

	it('custom body templates use the trigger keys', () => {
		expect(fillTemplate('{"who": "{{playerName}}", "hit": {{ damage }}, "pct": {{percent}}, "x": {{missing}}}', { playerName: 'Mango', damage: 23.5, percent: 104 }))
			.toBe('{"who": "Mango", "hit": 23.5, "pct": 104, "x": null}');
	});

	it('sharing strips bearer tokens; imports get a fresh id when it clashes and start disabled', () => {
		const f = flow();
		(f.nodes[2].data as any).bearerToken = 'hunter2';
		const shared = flowForSharing(f);
		expect(JSON.stringify(shared)).not.toContain('hunter2');
		expect(flowForImport(shared, ['f1'], () => 'f2')).toMatchObject({ id: 'f2', enabled: false });
		expect(flowForImport(shared, [], () => 'f2')).toMatchObject({ id: 'f1', enabled: false });
	});

	it('custom bodies may be any text; unknown keys are problems; state keys are always known', () => {
		const f = flow();
		(f.nodes[2].data as any).body = 'custom';
		(f.nodes[2].data as any).template = '{"pct": {{percent}}, "who": "{{playerName}}", "score": {{state.score.1}}}';
		expect(validateFlow(f)).toEqual([]);
		(f.nodes[2].data as any).template = 'plain text {{playerName}}';
		expect(validateFlow(f)).toEqual([]);
		(f.nodes[2].data as any).template = '{{stocksLeft}} {{state.nope}}'; // stocksLeft belongs to "loses a stock"
		expect(validateFlow(f).join()).toContain('Unknown values: {{stocksLeft}}, {{state.nope}}');
		(f.nodes[2].data as any).method = 'GET'; // GET has no body — the template is ignored
		expect(validateFlow(f)).toEqual([]);
		(f.nodes[2].data as any).method = 'PATCH'; // custom methods carry the body again
		expect(validateFlow(f).join()).toContain('Unknown values');
		(f.nodes[2].data as any).method = 'PUT /x';
		expect(validateFlow(f).join()).toContain('Request method may only use letters');
	});

	it('headers: names validated, {{keys}} in values checked, only the names of secrets are shared', () => {
		const f = flow();
		(f.nodes[2].data as any).headers = [{ name: 'X-Api-Key', value: 'abc' }, { name: 'X-Who', value: '{{playerName}}' }];
		expect(validateFlow(f)).toEqual([]);
		expect((flowForSharing(f).nodes[2].data as any).headers).toEqual([{ name: 'X-Api-Key', value: '{{secret.homey}}' }, { name: 'X-Who', value: '{{playerName}}' }]);
		(f.nodes[2].data as any).headers = [{ name: 'Bad Name', value: '{{nope}}' }];
		expect(validateFlow(f).join()).toMatch(/Header names.*Unknown value: \{\{nope\}\}/);
	});

	it('OAuth: validated; the client secret is left out when sharing', () => {
		const f = flow();
		(f.nodes[2].data as any).oauth = { tokenUrl: 'https://auth.example/token', clientId: 'id', clientSecret: 's3cret' };
		expect(validateFlow(f)).toEqual([]);
		expect(JSON.stringify(flowForSharing(f))).not.toContain('s3cret');
		(f.nodes[2].data as any).oauth = { tokenUrl: 'auth.example', clientId: '', clientSecret: '' };
		expect(validateFlow(f)).toEqual(expect.arrayContaining(['OAuth needs a http(s) token URL', 'OAuth needs a client ID']));
	});

	it('state keys and URL encoding when filling', () => {
		expect(fillTemplate('{{state.players.1.name}} {{state.score.1}}-{{state.score.2}}', { 'state.players.1.name': 'Mango', 'state.score.1': 2, 'state.score.2': 1 })).toBe('Mango 2-1');
		expect(fillTemplate('https://x/?who={{playerName}}', { playerName: 'A & B' }, '', encodeURIComponent)).toBe('https://x/?who=A%20%26%20B');
	});

	it('{{key ?? text}} is the text while the value is empty', () => {
		const t = { percent: null, name: '', damage: 0, won: false };
		expect(fillTemplate('{"pct": {{percent ?? 0}}, "who": "{{ name??nobody yet }}"}', t)).toBe('{"pct": 0, "who": "nobody yet"}');
		expect(fillTemplate('{{damage ?? 5}} {{won ?? x}} {{other ?? a ?? b}} {{percent ??}}|{{percent}}', t, '–')).toBe('0 false a ?? b |–');
		expect(fillTemplate('https://x/{{name ?? a b}}', t, '', encodeURIComponent)).toBe('https://x/a%20b');
		expect(fillTemplate('{{secret.homey ?? x}} {{secret.homey}}', t, '', undefined, () => 'VALUE')).toBe('{{secret.homey ?? x}} VALUE');
		expect(prettifyTemplate('{"pct":{{percent??0}},"who":"{{name ?? x}}","or":{{name ?? "x"}}}')).toBe('{\n  "pct": {{percent ?? 0}},\n  "who": "{{name ?? x}}",\n  "or": {{name ?? "x"}}\n}');
		// What takes the place of a value has to be JSON too, or the request is broken only while the value is empty.
		expect(['{"pct": {{percent ?? none}}}', '{"pct": {{percent ??}}}'].map(prettifyTemplate)).toEqual([null, null]);
		expect(conditionPasses({ type: 'compare', left: '{{percent ?? 999}}', op: '<', right: '50' }, ctx(), t)).toBe(false);
		// Without one an empty value is less than anything: a cleared counter is less than 3.
		expect(conditionPasses({ type: 'compare', left: '{{percent}}', op: '<', right: '50' }, ctx(), t)).toBe(true);

		const f = flow();
		const problems = (text: string) => (Object.assign(f.nodes[2].data, { body: 'custom', template: text }), validateFlow(f));
		expect([problems('{{percent ?? 0}} {{playerName ?? player}}'), problems('{{nope ?? 0}}')]).toEqual([[], ['Unknown value: {{nope}}']]);
		expect(problems('{{playerName ?? state.players.1.name}}')).toEqual(['"state.players.1.name" after ?? is used as a text, not as a value']);
		expect(problems('{{playerName ?? {{percent}}}}')).toEqual(['"{{percent}}" after ?? is used as a text, not as a value']);
		expect(problems('{{secret.homey ?? x}}')).toEqual(["A secret can't have a text after ??"]);
		// Not read as a key, so the site would get it word for word.
		for (const text of ['{"last": {{percent ?? {}}}}', '{{percent ?? {"none": true}}}', '{{percent ?? a\nb}}', '{{shared.Mål ?? {}}}']) expect(problems(text)).toEqual(["What comes after ?? can't have {, } or a line break in it"]);
		f.nodes[2].data = { type: 'calculate', key: 'left', formula: '{{percent ?? state.players.1.percent}} + (nope ?? 1)' };
		expect(validateFlow(f)).toEqual(['Unknown value: {{nope}}']);
		const calculate = (formula: string) => ((f.nodes[2].data = { type: 'calculate', key: 'left', formula }), validateFlow(f));
		expect([calculate('{{percent ?? damage}} * 2'), calculate('{{percent ?? 5}} * 2')]).toEqual([[], []]);
		expect(calculate('{{percent ?? none}} * 2')).toEqual(['Formula "{{percent ?? none}} * 2": "none" is text, not a number']);
		expect(calculate('{{percent ?? state.players.1.precent}}')).toEqual(['Unknown value: {{state.players.1.precent}}']);
	});

	it('an own body: an empty value alone in JSON is null, in a text it is nothing', () => {
		const t = { won: 1, lost: null, name: null, tag: 'a"b' };
		expect(fillBody('{"score": {{lost}}, "text": "Won: {{won}}, lost: {{lost}}", "say": "\\"{{name}}\\"", "next": [{{lost}}]}', t)).toBe('{"score": null, "text": "Won: 1, lost: ", "say": "\\"\\"", "next": [null]}');
		expect(['Score: {{lost}}', '{{lost}}', 'text={{lost}}&x=1', '{"or": {{lost ?? 0}}}', '{"tag": "{{tag}}", "lost": "{{lost}}"}'].map((body) => fillBody(body, t))).toEqual(['Score: ', '', 'text=&x=1', '{"or": 0}', '{"tag": "a\\"b", "lost": ""}']);
		// Only a part of it is JSON: a form, one per line, a query.
		expect(['payload={"best": {{lost}}}', '{"a": 1}\n{"best": {{lost}}, "b": [1, {{ lost }}]}', '{ set(best: {{lost}}, x: 1) { id } }'].map((body) => fillBody(body, t))).toEqual(['payload={"best": null}', '{"a": 1}\n{"best": null, "b": [1, null]}', '{ set(best: null, x: 1) { id } }']);
		// JSON or a query that is a text of it (MQTT, GraphQL), but not a text for people that only has brackets.
		const inside = { '{"payload": "{\\"best\\": {{lost}}, \\"who\\": \\"{{name}}\\"}"}': '{"payload": "{\\"best\\": null, \\"who\\": \\"\\"}"}', '{"query": "mutation { set(best: {{lost}}, all: [{{lost}}]) { id } }"}': '{"query": "mutation { set(best: null, all: [null]) { id } }"}', '{"content": "[{{name}}] won, {{lost}}"}': '{"content": "[] won, "}' };
		expect(Object.keys(inside).map((body) => fillBody(body, t))).toEqual(Object.values(inside));
	});

	it('an example is laid out as saving does it: opening and saving one changes nothing', () => {
		const bodies = DEMO_FLOWS.flatMap((f) => f.nodes).flatMap(({ data }) => ('template' in data && data.template ? [data.template] : []));
		expect(bodies.length).toBeGreaterThan(0);
		expect(bodies.map((body) => prettifyTemplate(body) ?? body)).toEqual(bodies);
	});

	it('a value stays inside its text in JSON, also in JSON that is a text itself', () => {
		const name = 'The "Nova" \\o/\n", "content": "@everyone';
		const said = (body: string) => JSON.parse(fillBody(body, { name, n: 3, list: '[1, 2]' }, () => 'a"b'));
		expect(said('{"content": "Now: {{name}}, {{n}}", "n": {{n}}, "all": {{list}}, "key": "{{secret.x}}", "{{name}}": "{{gone ?? "none"}}"}')).toEqual({ content: `Now: ${name}, 3`, n: 3, all: [1, 2], key: 'a"b', [name]: '"none"' });
		expect(JSON.parse(said('{"payload": "{\\"who\\": \\"{{name}}\\", \\"n\\": {{n}}}"}').payload)).toEqual({ who: name, n: 3 });
		// Quotation marks around a name in a text for people are only that.
		expect(said('{"content": "He said \\"{{name}}\\""}')).toEqual({ content: `He said "${name}"` });
		// Anything else is sent as it was written, and a value never brings another key along.
		expect(fillBody('who={{name}}', { name })).toBe(`who=${name}`);
		expect(said('{"a": "{{name}}", "b": "\uE0001\uE000"}').b).toBe('\uE0001\uE000');
		expect(JSON.parse(fillBody('{"a": "{{tag}}", "b": "{{secret.x}}"}', { tag: '\uE0001\uE000' }, () => 'key')).a).toBe('\uE0001\uE000');
	});

	it('every formula of a card is checked, and a file is no value of a list with the same name', () => {
		const card = (data: FlowAction) => validateFlow({ ...flow(), nodes: [...flow().nodes, { id: 'l', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'list', key: 'clips', op: 'shuffle' } }, { id: 'x', kind: 'action', position: { x: 0, y: 0 }, data }] });
		const media = (path: string, start = '') => card({ type: 'setHighlightVideo', key: 'game', path, start });
		expect([media('{{clips[0].file ?? clips.mp4}}'), media('x', '{{percent}} ?? 5'), card({ type: 'timer', key: 'k', seconds: 10 }), card({ type: 'list', key: 'clips', op: 'limit', count: '5' })]).toEqual([[], [], [], []]);
		expect(media('{{clips[0].file ?? clips.last.file}}')).toEqual(['"clips.last.file" after ?? is used as a text, not as a value']);
		expect([media('x', '5 +'), card({ type: 'timer', key: 'k', seconds: '10s' }), card({ type: 'list', key: 'clips', op: 'limit', count: '5 +' })]).toEqual([
			['Formula "5 +": ends too early'], ['Formula "10s": unexpected "s"'], ['Formula "5 +": ends too early'],
		]);
		// Left from another choice in "Do", and not on the card any more.
		expect(card({ type: 'list', key: 'clips', op: 'limit', count: '5', formula: '{{item.score ?? clips.count}} + {{nope}}' })).toEqual([]);
	});

	it('prettify keeps keys, quoted or bare; null when not JSON', () => {
		expect(prettifyTemplate('{"who":"{{playerName}}","pct":{{percent}},"s":[{{state.score.1}}]}')).toBe(
			'{\n  "who": "{{playerName}}",\n  "pct": {{percent}},\n  "s": [\n    {{state.score.1}}\n  ]\n}',
		);
		expect(prettifyTemplate('hello {{playerName}}')).toBeNull();
		// What somebody typed stays: two lines with one name, their order, and signs written as a code (an empty Discord field).
		const typed = '{\n  "2": "{{p1Name}}",\n  "1": "\\u200b",\n  "text": "a",\n  "text": "\\u007b\\u007b b }}"\n}';
		expect(prettifyTemplate(typed)).toBe(typed);
		expect(prettifyTemplate('{"text": "never closed}')).toBeNull();
		// It happens by itself when a flow is saved, so nothing may get another meaning: a long number, 1.0, a number in a text.
		const written = '{\n  "id": 12345678901234567890,\n  "x": 1.0,\n  "big": -1e5,\n  "text": "10 of 20",\n  "list": [\n    1,\n    {{percent ?? 0}}\n  ]\n}';
		expect(prettifyTemplate(written.replace(/\s*\n\s*/g, ''))).toBe(written);
		expect(prettifyTemplate(written)).toBe(written);
		expect(['{"x": 01}', '{"x": 1.}', '{"x": 1 2}'].map(prettifyTemplate)).toEqual([null, null, null]);
	});

	it('picture cards: what they hand on, what they need, and a folder stays on this computer', () => {
		const demo = DEMO_FLOWS.find((f) => f.id === 'demo-matchup-picture')!;
		const having = (data: object) => ({ ...demo, nodes: demo.nodes.map((n) => (n.id === 'a' ? { ...n, data: { ...n.data, ...data } } : n)) }) as Flow;
		expect(keysBefore(demo, 'm')).toEqual(expect.arrayContaining(['picture', 'picturePath']));
		expect(keyOrigins(demo, 'm').picture).toMatchObject({ kind: 'action', type: 'overlayPicture' });
		expect(validateFlow(having({ overlay: '' }))).toEqual(['Choose the overlay to take a picture of']);
		for (const folder of ['', ' ', '/Users/x/Pictures', 'D:\\Stream', 'd:/Stream', '\\\\nas\\stream']) expect([folder, validateFlow(having({ folder }))]).toEqual([folder, []]);
		for (const folder of ['Stream', '~/Stream', './x', 'C:']) expect([folder, validateFlow(having({ folder }))]).toEqual([folder, ['The folder for the picture needs its whole path']]);
		for (const flow of [flowForSharing(having({ folder: '/Users/x' })), flowForImport(having({ folder: '/Users/x' }), [], () => 'x')]) {
			expect(JSON.stringify(flow)).not.toContain('/Users/x');
			expect(validateFlow(flow)).toEqual([]);
		}
	});

	it('every demo flow is valid (and ships disabled)', () => {
		for (const demo of DEMO_FLOWS) {
			expect([demo.name, validateFlow(demo)]).toEqual([demo.name, []]);
			expect(demo.enabled).toBe(false);
		}
	});
});

describe('timer cards and the scene switching flow', () => {
	const sceneFlow = { ...SCENE_SWITCHING_FLOW, enabled: true };
	const scenesOf = (steps: { action: { type: string; scene?: string; seconds?: number | string } }[]) =>
		steps.map((s) => (s.action.type === 'setScene' ? s.action.scene : s.action.type === 'timer' ? `timer ${s.action.seconds}` : s.action.type));
	const end = (state: Record<string, unknown>) => ({ type: 'gameEnd' as const, tokens: state as never });

	it('the shipped flow is valid', () => {
		expect(validateFlow(sceneFlow)).toEqual([]);
	});

	it('a timer stops the path; what follows runs when it fires, with conditions checked then', () => {
		const steps = stepsToRun(sceneFlow, end({ 'state.set.isComplete': false, 'state.set.isActive': true }), ctx());
		expect(scenesOf(steps)).toEqual(['postGame', 'timer 15']);
		const timer = steps.find((s) => s.action.type === 'timer')!;
		expect(scenesOf(stepsAfter(sceneFlow, timer.nodeId, ctx(), { 'state.scene': 'postGame' }))).toEqual(['strikePhase']);
		expect(stepsAfter(sceneFlow, timer.nodeId, ctx(), { 'state.scene': 'inGame' })).toEqual([]); // a new game started
	});

	it('routes a game end like the built-in rules', () => {
		expect(scenesOf(stepsToRun(sceneFlow, end({ 'state.set.isComplete': false, 'state.set.isActive': false }), ctx()))).toEqual(['postGame', 'timer 150']);
		expect(scenesOf(stepsToRun(sceneFlow, end({ 'state.set.isComplete': true, 'state.mode': 'direct' }), ctx()))).toEqual(['postSet', 'timer 150']);
		expect(scenesOf(stepsToRun(sceneFlow, end({ 'state.set.isComplete': true, 'state.mode': 'ranked' }), ctx()))).toEqual(['rankChange', 'timer 30']);
		expect(scenesOf(stepsToRun(sceneFlow, { type: 'gameStart', tokens: {} }, ctx()))).toEqual(['cancelTimer', 'inGame']);
		expect(scenesOf(stepsToRun(sceneFlow, { type: 'dolphinConnection', connected: false, tokens: {} }, ctx()))).toEqual(['waitingForDolphin']);
		expect(scenesOf(stepsToRun(sceneFlow, { type: 'rankChange', tokens: {} }, ctx()))).toEqual(['rankChange', 'timer 8']);
		expect(scenesOf(stepsToRun(sceneFlow, { type: 'strikeAction', event: 'strike', tokens: { 'state.scene': 'postGame' } }, ctx()))).toEqual(['strikePhase']);
		expect(stepsToRun(sceneFlow, { type: 'strikeAction', event: 'pick', tokens: { 'state.scene': 'inGame' } }, ctx())).toEqual([]); // never over a game
	});

	it('a set that starts during a game leaves the game on stream, and "Rank change" goes on without a new rank', () => {
		const started = (flow: Flow, scene: string) => scenesOf(stepsToRun(flow, { type: 'setStart', tokens: { 'state.scene': scene } }, ctx()));
		const ranked = (flow: Flow) => {
			const steps = stepsToRun(flow, end({ 'state.set.isComplete': true, 'state.mode': 'ranked' }), ctx());
			const timer = steps.find((s) => s.action.type === 'timer');
			return [scenesOf(steps), timer ? scenesOf(stepsAfter(flow, timer.nodeId, ctx(), {})) : []];
		};
		const now = (flow: Flow) => [validateFlow(flow), started(flow, 'menu'), started(flow, 'inGame'), ...ranked(flow)];
		const right = [[], ['cancelTimer', 'strikePhase'], ['cancelTimer'], ['rankChange', 'timer 30'], ['postSet', 'timer 150']];
		expect(now(sceneFlow)).toEqual(right);

		// As it was installed up to beta.100: without the two cards.
		const added = ['no-game', 'rank-change-wait'], moved: Record<string, number> = { strike: 250, 'post-set': 500, 'post-set-wait': 500, 'menu-after-set': 500 };
		const old: Flow = {
			...sceneFlow,
			nodes: sceneFlow.nodes.filter((n) => !added.includes(n.id)).map((n) => (moved[n.id] ? { ...n, position: { ...n.position, x: n.position.x - moved[n.id] } } : n)),
			edges: [...sceneFlow.edges.filter((e) => !added.includes(e.source) && !added.includes(e.target)), { id: 'cancel-on-set-strike', source: 'cancel-on-set', target: 'strike' }],
		};
		expect(now(old)).toEqual([[], ['cancelTimer', 'strikePhase'], ['cancelTimer', 'strikePhase'], ['rankChange'], []]);
		const upgraded = upgradeSceneFlow(old), sorted = (flow: Flow) => [flow.nodes, flow.edges].map((list) => [...list].sort((a, b) => a.id.localeCompare(b.id)));
		expect(sorted(upgraded)).toEqual(sorted(sceneFlow));
		expect(upgradeSceneFlow(upgraded)).toBe(upgraded);

		// Joined in another way: that is the user's own.
		const own = { ...old, edges: old.edges.map((e) => (e.id === 'cancel-on-set-strike' ? { ...e, id: 'e-1' } : e)) };
		expect([upgradeSceneFlow(own), upgradeSceneFlow(sceneFlow)]).toEqual([own, sceneFlow]);
		const goesOn = { ...old, edges: [...old.edges, { id: 'e-2', source: 'rank-change', target: 'menu-after-rank' }] };
		expect(ranked(upgradeSceneFlow(goesOn))).toEqual([['rankChange', 'menu'], []]);
	});

	it('timer and cancel-timer cards need a key', () => {
		const f = flow();
		f.nodes.push({ id: 'w', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'timer', key: ' ', seconds: 5 } });
		expect(validateFlow(f).join()).toContain('The timer needs a name');
	});
});

describe('outputs: And cards Yes / No, actions Continue / Error', () => {
	// When damage → If percent >= 100 → Yes: POST / No: log; the POST's Continue → notify, Error → log
	const branching = (): Flow => ({
		id: 'b', name: 'Branching', enabled: true,
		nodes: [
			{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'damageTaken', player: 'any' } },
			{ id: 'c', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'playerPercent', player: 'p1', compare: '>=', value: 100 } },
			{ id: 'post', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'httpPost', url: 'http://x', body: 'trigger' } },
			{ id: 'low', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: 'low' } },
			{ id: 'ok', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'notify', message: 'sent' } },
			{ id: 'fail', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: 'failed: {{error}}' } },
		],
		edges: [
			{ id: 'e1', source: 't', target: 'c' },
			{ id: 'e2', source: 'c', target: 'post' },
			{ id: 'e3', source: 'c', target: 'low', sourceHandle: 'false' },
			{ id: 'e4', source: 'post', target: 'ok' },
			{ id: 'e5', source: 'post', target: 'fail', sourceHandle: 'error' },
		],
	});
	const ids = (steps: { nodeId: string }[]) => steps.map((s) => s.nodeId);

	it('a condition runs its Yes path when it holds and its No path when it does not', () => {
		expect(ids(stepsToRun(branching(), hit(10), ctx({ players: [{ stocks: 2, percent: 120 }, { stocks: 4, percent: 0 }] })))).toEqual(['post']);
		expect(ids(stepsToRun(branching(), hit(10), ctx({ players: [{ stocks: 2, percent: 40 }, { stocks: 4, percent: 0 }] })))).toEqual(['low']);
	});

	it('a card that can fail waits: Continue after it worked, Error when it failed ({{error}} is a known key)', () => {
		expect(ids(stepsAfter(branching(), 'post', ctx(), {}, 'continue'))).toEqual(['ok']);
		expect(ids(stepsAfter(branching(), 'post', ctx(), {}, 'error'))).toEqual(['fail']);
		expect(validateFlow(branching())).toEqual([]);
	});

	it('Calculate cards wait, so a condition after them sees their new {{key}}', () => {
		const f: Flow = {
			id: 's', name: 'Score', enabled: true,
			nodes: [
				{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'sequence', kind: 'punish', player: 'any' } },
				{ id: 'kill', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'calculate', key: 'total', formula: '{{didKill}} * 50' } },
				{ id: 'gate', kind: 'condition', position: { x: 0, y: 0 }, data: { type: 'compare', left: '{{total}}', op: '>=', right: '40' } },
				{ id: 'mark', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'log', message: 'score {{total}}' } },
			],
			edges: [
				{ id: 'e1', source: 't', target: 'kill' },
				{ id: 'e2', source: 'kill', target: 'gate' },
				{ id: 'e3', source: 'gate', target: 'mark' },
			],
		};
		const seq = { type: 'sequence', kind: 'punish', player: 1, isCurrentPlayer: false, tokens: { didKill: true } } as FlowEventWithTokens;
		expect(ids(stepsToRun(f, seq, ctx()))).toEqual(['kill']);
		expect(ids(stepsAfter(f, 'kill', ctx(), { total: 50 }))).toEqual(['mark']);
		expect(ids(stepsAfter(f, 'kill', ctx(), { total: 0 }))).toEqual([]);
		expect(stepsToRun(f, { ...seq, kind: 'combo' } as FlowEventWithTokens, ctx())).toEqual([]); // trigger wants punishes
		expect(validateFlow(f)).toEqual([]);
		expect(validateFlow({ ...f, nodes: f.nodes.map((n) => (n.id === 'kill' ? { ...n, data: { type: 'calculate', key: 'total', formula: '{{didKill}} * (50' } } : n)) as Flow['nodes'] })).toEqual([expect.stringMatching(/missing \)/)]);
		// chained: a later Calculate uses an earlier key; keys are plain names
		const chained = { ...f, nodes: [...f.nodes, { id: 'double', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'calculate', key: 'double', formula: '{{total}} * 2' } }] } as Flow;
		expect(validateFlow(chained)).toEqual([]);
		expect(knownKeyCheck(chained)('double')).toBe(true);
		expect(knownKeyCheck(chained)('nope')).toBe(false);
		expect(validateFlow({ ...f, nodes: f.nodes.map((n) => (n.id === 'kill' ? { ...n, data: { type: 'calculate', key: 'my total', formula: '1' } } : n)) as Flow['nodes'] })).toEqual(expect.arrayContaining([expect.stringMatching(/needs a name/)]));
	});

	it('old ✓/✕ edges on actions are migrated (once)', () => {
		const old: Flow = {
			...branching(),
			nodes: [...branching().nodes, { id: 'reel', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'setHighlightVideo', key: 'game', path: '' } }, { id: 'cancel', kind: 'action', position: { x: 0, y: 0 }, data: { type: 'cancelTimer', key: 'x' } }],
			edges: [
				{ id: 'e4', source: 'post', target: 'ok', sourceHandle: 'true' as never },
				{ id: 'e5', source: 'post', target: 'fail', sourceHandle: 'false' },
				{ id: 'e6', source: 'reel', target: 'ok', sourceHandle: 'true' as never },
				{ id: 'e6b', source: 'reel', target: 'low', sourceHandle: 'false' },
				{ id: 'e7', source: 'cancel', target: 'low', sourceHandle: 'false' },
				{ id: 'e8', source: 'c', target: 'low', sourceHandle: 'false' },
			],
		};
		const migrated = migrateFlow(old);
		const handles = migrated.edges.map((e) => `${e.source}>${e.target}:${e.sourceHandle ?? '-'}`);
		// actions never answer yes/no: ✓/Yes → Continue, ✕/No → Error on cards that can fail; And cards keep No
		expect(handles).toEqual(['post>ok:-', 'post>fail:error', 'reel>ok:-', 'reel>low:error', 'cancel>low:-', 'c>low:false']);
		expect(migrateFlow(migrated)).toBe(migrated);
	});
});

describe('flow problems', () => {
	it('lists scenes nothing switches to, invalid enabled flows and failures; the default scene flow covers every scene', () => {
		expect(flowProblems([{ ...SCENE_SWITCHING_FLOW, enabled: true }]).filter((p) => p.kind === 'scene')).toEqual([]);
		const problems = flowProblems([{ ...SCENE_SWITCHING_FLOW, enabled: false }, flow({ name: '' })], [{ at: 'now', flowId: 'f1', flowName: 'X', action: 'httpPost', card: 'a', message: '500' }]);
		expect(problems.filter((p) => p.kind === 'scene')).toHaveLength(7);
		expect(problems.map((p) => p.kind)).toEqual(expect.arrayContaining(['invalid', 'failure']));
	});
});

describe('keys a card can use (editor chips)', () => {
	it('only from the cards before it: When keys, Calculate / List values, {{file}} after OBS: save replay, {{error}} behind Error', () => {
		const f = HIGHLIGHTS_FLOW;
		const at = (id: string) => keysBefore(f, id);
		expect(at('calc-kill')).toEqual(expect.arrayContaining(['didKill', 'damage', 'kill']));
		expect(at('calc-kill')).not.toContain('total'); // set later in the chain
		expect(at('calc-total')).toEqual(expect.arrayContaining(['kill', 'damage', 'speed', 'swing', 'multi', 'long']));
		expect(at('replay-add')).toEqual(expect.arrayContaining(['total', 'fromFrame', 'toFrame']));
		expect(at('replay-add')).not.toContain('file'); // only after OBS: save replay
		expect(at('video-add')).toEqual(expect.arrayContaining(['file', 'fileSeconds', 'savedAt', 'clipStart', 'clipEnd']));
		expect(at('replay-add')).not.toContain('newSet'); // a Game starts key — not on this path
		expect(at('new-set')).toContain('newSet');
		expect(at('save')).not.toContain('error');
		expect(at('game-sort')).toEqual(expect.arrayContaining(['item.replay', 'item.startFrame', 'item.file', 'item.score', 'item.added'])); // the fields of each list it names
		expect(at('daily-sort')).toEqual(expect.arrayContaining(['item.file', 'item.start'])); // fields come along with addList
		expect(at('game-show')).toEqual(expect.arrayContaining(['slippiReplayGame', 'replayBufferGame', 'replayBufferGame.count']));
		// The loops of the flow that came before it.
		const before = (id: string) => keysBefore(OLD_HIGHLIGHTS, id);
		expect(before('save-failed')).toContain('error');
		expect(before('game-wait')).toEqual(expect.arrayContaining(['replayBufferGame.count', 'iGame'])); // the loop's timer reads the list + index
	});

	it('tooltips name the card that makes a key and what it means (nearest before)', () => {
		const origins = keyOrigins(HIGHLIGHTS_FLOW, 'video-add');
		expect(origins.total).toMatchObject({ kind: 'action', type: 'calculate', detail: expect.stringMatching(/^total = /) });
		expect(origins.file).toMatchObject({ type: 'obsSaveReplay', meaning: expect.stringMatching(/video OBS saved/) });
		expect(origins.didKill).toEqual({ kind: 'trigger', type: 'sequence' }); // When keys: meaning from KEY_INFO
		expect(keyOrigins(HIGHLIGHTS_FLOW, 'game-sort')['item.score'].meaning).toMatch(/Each item's "score"/);
		expect(keyOrigins(HIGHLIGHTS_FLOW, 'game-show')['replayBufferGame.count'].meaning).toBe('How many items "replayBufferGame" has');
		expect(keyOrigins(HIGHLIGHTS_FLOW, 'calc-kill').total).toBeUndefined();
		const described = { ...HIGHLIGHTS_FLOW, nodes: HIGHLIGHTS_FLOW.nodes.map((n) => (n.id === 'calc-total' && n.kind === 'action' && n.data.type === 'calculate' ? { ...n, data: { ...n.data, description: 'How good the moment is' } } : n)) };
		expect(keyOrigins(described, 'replay-add').total.meaning).toBe('How good the moment is');
	});
});

describe('one card for several lists, and a whole list on a Media element', () => {
	const card = (id: string, data: object) => ({ id, kind: 'action', position: { x: 0, y: 0 }, data }) as unknown as Flow['nodes'][number];
	const f = (...nodes: Flow['nodes']): Flow => ({ id: 'x', name: 'x', enabled: true, nodes: [{ id: 't', kind: 'trigger', position: { x: 0, y: 0 }, data: { type: 'gameEnd' } }, ...nodes], edges: nodes.map((n, i) => ({ id: `e${i}`, source: i ? nodes[i - 1].id : 't', target: n.id })) });
	const add = (key: string) => card('add', { type: 'list', op: 'add', key, fields: [{ name: 'file', value: '1' }] });

	it('names every list, and says which name is wrong', () => {
		expect(listsOf(add(' a, b ,,c'))).toEqual(['a', 'b', 'c']);
		expect(validateFlow(f(add('a, b')))).toEqual([]);
		expect(ownNames(f(add('a, b')))).toEqual(['a', 'b']);
		for (const key of ['', ' , ', 'a, my list', 'a, 1b']) expect(validateFlow(f(add(key)))).toEqual([expect.stringMatching(/^List needs a name/)]);
		expect(validateFlow(f(add('a, secret')))).toEqual([expect.stringMatching(/"secret" is taken/)]);
	});

	it('"Set media" plays a list only when Show is just that', () => {
		const flow = f(add('a, b'), card('n', { type: 'calculate', key: 'total', formula: '1' }));
		expect(['{{a}}', ' {{ b }} ', '{{c}}', '{{total}}', '{{a.1.file}}', '{{a[0].file}}', '{{a}}{{b}}', 'a', '', undefined].map((path) => listShown(flow, path))).toEqual(['a', 'b', ...Array(8).fill(undefined)]);
	});

	it('the flow says it in words, a value stays as it was', () => {
		const say = (path: string, key = 'game') => { const media = card('m', { type: 'setHighlightVideo', key, path }), names = flowNames(f(add('a'), media))('m'); return keyWords(describeCard(media, undefined, names), names); };
		expect(say('{{a}}')).toBe('Media "game" plays the list a');
		expect(say('{{a}}', 'game, set')).toBe('Media "game, set" plays the list a');
		expect(say('{{a.1.file}}')).toBe('Media "game" shows Number 1 in a: file');
		expect(say('')).toBe('Clear media "game"');
	});
});

describe('the Highlights flow Froggi comes with', () => {
	it('is valid, as the one before it still is', () => {
		expect([HIGHLIGHTS_FLOW, FROM_REPLAYS].map(validateFlow)).toEqual([[], []]);
		expect(validateFlow(migrateFlow(OLD_HIGHLIGHTS))).toEqual([]);
		expect([OLD_HIGHLIGHTS, HIGHLIGHTS_FLOW, FROM_REPLAYS].map((flow) => flow.nodes.filter((n) => n.kind !== 'note').length)).toEqual([88, 51, 36]);
		expect([HIGHLIGHTS_FLOW.enabled, FROM_REPLAYS.enabled]).toEqual([false, true]);
	});

	it.each([['with clips', HIGHLIGHTS_FLOW], ['from the replays', FROM_REPLAYS]])('nothing lies on top of anything, also with a wider font than ours: %s', (_, flow) => {
		// As in FlowNodeView: a line is 19.5 high, a card up to 256 wide, a note 320. Fewer letters to a line than there are with our font.
		const box = (n: Flow['nodes'][number]) => {
			const names = flowNames(flow)(n.id), lines = (letters: number) => Math.ceil(keyWords(describeCard(n, undefined, names), names).length / letters);
			return { id: n.id, ...n.position, w: n.kind === 'note' ? 320 : 256, h: n.kind === 'note' ? 40 + 19.5 * lines(38) : 52 + 19.5 * lines(29) };
		};
		const boxes = flow.nodes.map(box);
		const over = boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).map((b) => `${a.id} on ${b.id}`));
		expect(over).toEqual([]);
	});
});
