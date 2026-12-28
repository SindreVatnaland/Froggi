import type { Flow, FlowAction, FlowEdge, FlowNode } from '../models/types/flow';

/** Id of the shipped highlights flow (installed once, on). */
export const HIGHLIGHTS_FLOW_ID = 'highlights';

/**
 * Highlights, built only from generic cards — every rule and list is a card the user
 * (or the AI) can read and change:
 *  - a punish ends → not on a CPU / an idle opponent → Calculate cards score it → total ≥ 40 → into the library of highlights (for good)
 *    → its frames go into the slippiReplay lists (Highlight Replay elements) → 1.5 s later OBS saves its replay buffer → where the
 *    moment is in that file goes into the replayBuffer lists (Media elements) and to its highlight in the library
 *  - game end → both kinds: game = best 5, set = best 15 (time order), daily = today's top 20 % (20–100, at
 *    most 5 per game), the day's clips shuffled → Media names game / set / daily play their list → the clips of earlier days that
 *    nothing uses go to the trash
 *  - a game start empties the Media elements and the game lists; a new set empties the set lists
 *
 * The flow that is on has only the replays' part of this. The example "Highlights with OBS clips" has all of it.
 *
 * A change to its cards needs a new number in `HIGHLIGHTS_FLOW_SEEDED` and its fingerprint in
 * electron/utils/shippedHighlights.ts (a test says which), or nobody who has it gets the change.
 */

/** The rules: one Calculate each. */
const RULES: { key: string; formula: string; note: string }[] = [
	{ key: 'kill', formula: '{{didKill}} * 50 + {{gameEnding}} * 25', note: 'Kill: kills weigh the most (50); the game-ending kill 25 more.' },
	{ key: 'damagePoints', formula: 'min({{damage}}, 120) / 2', note: 'Damage done in the sequence: half of it, up to 60.' },
	{ key: 'speed', formula: '({{hits}} >= 3) * clamp({{hitsPerSecond}} * 8, 0, 25)', note: 'Speed, from three hits on: hits per second × 8, up to 25.' },
	{ key: 'swing', formula: 'max({{winChanceSwing}}, 0) * 0.8', note: 'Win-chance swing: how much the attacker\'s chance to win went up (percent points × 0.8). Self-destructs are no sequence, so they never score.' },
	{ key: 'multi', formula: '({{teamKills}} >= 2) * 40', note: 'Multi-kill (doubles): two KOs by the same team within 5 s, 40.' },
	{ key: 'long', formula: '-max({{seconds}} - max(8, {{hits}} * 2), 0) * 3', note: 'Slow sequences (e.g. a long off-stage chase) lose 3 per second after 8 s, or after 2 s per hit when that is longer.' },
	{ key: 'depth', formula: '1 + 0.2 * (1 - {{gameStocksLeft}} / max({{gameStocksTotal}}, 1)) + 0.1 * ({{state.match.gameNumber}} - 1) / max({{state.match.bestOf}} - 1, 1)', note: 'Depth: later counts a bit more, up to +20 % for the last stocks of a game, up to +10 % for the last game of a set (a last-stock clutch beats the same combo on the first stock).' },
	{ key: 'activity', formula: 'clamp({{victimInputsPerSecond}} / 3, 0.25, 1)', note: 'Opponent activity: people playing do 4+ inputs per second; below 3 the score shrinks (down to ×0.25): a combo on someone barely holding the controller isn\'t a highlight.' },
	{ key: 'total', formula: '({{kill}} + {{damagePoints}} + {{speed}} + {{swing}} + {{multi}} + {{long}}) * {{depth}} * {{activity}}', note: 'Total: the rules above added up, times depth and activity. That is the highlight\'s score.' },
];

/** `obs`: only for the clips from OBS. `alone`: what a card is without them. */
type Step = { id: string; y: number; obs?: true; alone?: Pick<Step, 'data' | 'note'>; kind?: 'trigger' | 'condition'; data: FlowNode['data']; note?: string };
/** Cards under each other, a note beside the ones that have one. A card is up to 256 wide and 71 to 169 high, a note up to 320 wide. */
const column = (x: number, steps: Step[]): FlowNode[] =>
	steps.flatMap(({ id, y, kind = 'action', data, note }) => [
		{ id, kind, position: { x, y }, data } as FlowNode,
		...(note ? [{ id: `note-${id}`, kind: 'note', position: { x: x + 280, y }, data: { type: 'note', text: note } } as FlowNode] : []),
	]);
const chain = (...ids: string[]): FlowEdge[] => ids.slice(1).map((id, i) => ({ id: `e-${ids[i]}-${id}`, source: ids[i], target: id }));

type List = Extract<FlowAction, { type: 'list' }>;
/** A List card, for one list or several. */
const list = (key: string, card: Omit<List, 'type' | 'key'>): List => ({ type: 'list', key, ...card });
const add = (key: string, fields: Record<string, string>) => list(key, { op: 'add', fields: Object.entries(fields).map(([name, value]) => ({ name, value })) });
/** Both kinds of the same list: frames of the game's .slp (Highlight Replay) and replay-buffer clips (Media). */
const both = (scope: string) => `slippiReplay${scope}, replayBuffer${scope}`;

const START: Step[] = [
	{ id: 't-start', y: 255, kind: 'trigger', data: { type: 'gameStart' } },
	{ id: 'settings', obs: true, y: 348, data: { type: 'obsReplayBufferSettings', seconds: 30, format: 'hybrid_mp4', fileName: 'Froggi game {{state.match.gameNumber}}' }, note: 'OBS replay buffer: 30 s, Hybrid MP4, started if it is off.' },
	{ id: 'empty', obs: true, y: 460, data: { type: 'setHighlightVideo', key: 'game, set, daily', path: '' }, note: 'A game starts: empty the Media elements (nothing to show in game).' },
	{ id: 'clear-game', y: 572, data: { type: 'clearValues', keys: both('Game') }, note: 'This game\'s lists start over.' },
	{ id: 'new-set', y: 697, kind: 'condition', data: { type: 'compare', left: '{{newSet}}', op: '==', right: 'true' } },
	{ id: 'clear-set', y: 802, data: { type: 'clearValues', keys: both('Set') }, note: 'A new set (or a set started on the dashboard): the set lists start over.' },
	{ id: 't-set', y: 927, kind: 'trigger', data: { type: 'setStart' } },
];

/** Where each rule stands: one with a long formula or note needs more room. */
const RULE_Y = [592, 717, 842, 967, 1118, 1243, 1368, 1532, 1683];
const SCORE: Step[] = [
	{ id: 't-seq', y: 255, kind: 'trigger', data: { type: 'sequence', kind: 'punish', player: 'any' } },
	{ id: 'not-cpu', y: 348, kind: 'condition', data: { type: 'compare', left: '{{victimIsCpu}}', op: '==', right: 'false' }, note: 'Only against people: punishes on a CPU are skipped.' },
	{ id: 'active', y: 460, kind: 'condition', data: { type: 'compare', left: '{{victimInputsPerSecond}}', op: '>', right: '0' }, note: 'Skip it when the opponent isn\'t touching the controller (no inputs during it and the 3 s before).' },
	...RULES.map((r, i): Step => ({ id: `calc-${r.key}`, y: RULE_Y[i], data: { type: 'calculate', key: r.key, formula: r.formula, description: r.note }, note: r.note })),
	{ id: 'gate', y: 1827, kind: 'condition', data: { type: 'compare', left: '{{total}}', op: '>=', right: '40' }, note: 'A candidate from 40: every kill passes; other punishes need damage, speed or a big swing.' },
];

const KEEP: Step[] = [
	{ id: 'calc-to', y: 255, data: { type: 'calculate', key: 'toFrame', formula: '{{endFrame}} + 60', description: 'The last frame to show: 1 s after the punish.' } },
	{ id: 'calc-from', y: 360, data: { type: 'calculate', key: 'fromFrame', formula: 'max({{startFrame}} - 150, {{toFrame}} - 600)', description: 'The first frame to show: 2.5 s before the first hit, at most 10 s in all.' }, note: 'The window: 2.5 s before the first hit to 1 s after the end (at most the last 10 s of a long one), in game frames (60 per second).' },
	{ id: 'library', y: 492, data: { type: 'saveHighlight', score: '{{total}}', from: '{{fromFrame}}', to: '{{toFrame}}' }, note: 'Into your library, for good: who did it to whom, the points and the frames. They are all under Stream, Highlights.' },
	{ id: 'replay-add', y: 629, data: add('slippiReplayGame, slippiReplaySet, slippiReplayToday', { replay: '{{state.replay.file}}', startFrame: '{{fromFrame}}', endFrame: '{{toFrame}}', score: '{{total}}', game: '{{state.replay.file}}' }), note: 'Into the replay lists (game, set, today): the game\'s .slp, the frames and the score. Highlight Replay elements draw these.' },
	{ id: 'wait-save', obs: true, y: 832, data: { type: 'timer', key: 'save-{{startFrame}}', seconds: 1.5 }, note: 'Wait until the 1 s after the punish is recorded (+ a little margin). The timer\'s name holds {{startFrame}}, so every punish has its own.' },
	{ id: 'save', obs: true, y: 964, data: { type: 'obsSaveReplay' }, note: 'OBS saves its replay buffer: {{file}} (its id), {{fileSeconds}} (its length), {{savedAt}} (when it ends).' },
	{ id: 'calc-end', obs: true, y: 1096, data: { type: 'calculate', key: 'clipEnd', formula: 'min({{fileSeconds}}, {{fileSeconds}} - ({{savedAt}} - {{endTime}}) / 1000 + 1)', description: 'Where the moment ends in the file (seconds).' } },
	{ id: 'calc-start', obs: true, y: 1240, data: { type: 'calculate', key: 'clipStart', formula: 'max(0, {{fileSeconds}} - ({{savedAt}} - {{startTime}}) / 1000 - 2.5, {{clipEnd}} - 10)', description: 'Where the moment starts in the file (seconds).' }, note: 'Where the moment is in the file: the file ends at {{savedAt}}, so a moment at {{startTime}} is ({{savedAt}} - {{startTime}}) / 1000 s before its end.' },
	{ id: 'video-add', obs: true, y: 1391, data: add('replayBufferGame, replayBufferSet, replayBufferToday', { file: '{{file}}', start: '{{clipStart}}', end: '{{clipEnd}}', score: '{{total}}', game: '{{state.replay.file}}' }), note: 'Into the video lists (game, set, today): the file, where the moment is in it, and the score. Media elements play these.' },
	{ id: 'library-clip', obs: true, y: 1594, data: { type: 'saveHighlight', score: '{{total}}', file: '{{file}}', start: '{{clipStart}}', end: '{{clipEnd}}' }, note: 'The same highlight in your library gets its clip.' },
];

const PICK: Step[] = [
	{ id: 't-end', y: 255, kind: 'trigger', data: { type: 'gameEnd' } },
	{ id: 'wait-picks', alone: { data: { type: 'timer', key: 'highlight-picks', seconds: 1 }, note: 'Wait 1 s: the last punish is in the lists by then.' }, y: 348, data: { type: 'timer', key: 'highlight-picks', seconds: 5 }, note: 'Wait 5 s: the last punish\'s replay buffer is saved by then.' },
	{ id: 'game-sort', y: 460, data: list(both('Game'), { op: 'sort', formula: '{{item.score}}', order: 'high' }), note: 'Game: the best 5, in the order they happened.' },
	{ id: 'game-limit', y: 585, data: list(both('Game'), { op: 'limit', count: '5' }) },
	{ id: 'game-time', y: 710, data: list(both('Game'), { op: 'sort', formula: '{{item.added}}', order: 'low' }) },
	{ id: 'set-sort', y: 854, data: list(both('Set'), { op: 'sort', formula: '{{item.score}}', order: 'high' }), note: 'Set: the best 15, in the order they happened.' },
	{ id: 'set-limit', y: 979, data: list(both('Set'), { op: 'limit', count: '15' }) },
	{ id: 'set-time', y: 1104, data: list(both('Set'), { op: 'sort', formula: '{{item.added}}', order: 'low' }) },
	{ id: 'today', y: 1229, data: list(both('Today'), { op: 'filter', formula: '{{item.added}} >= {{state.time.today}}' }), note: 'Today only: drop the ones from before midnight.' },
];

const ofToday = (kind: string) => `max(20, min(100, round(count(${kind}Today) * 0.2)))`;
const DAILY: Step[] = [
	{ id: 'daily-clear', y: 255, data: { type: 'clearValues', keys: both('Daily') }, note: 'Daily: today\'s top 20 %, at least 20 (fewer only when today has fewer), at most 100, at most 5 per game, best first.' },
	{ id: 'slippiReplay-daily-add', y: 387, data: list('slippiReplayDaily', { op: 'addList', from: 'slippiReplayToday' }) },
	{ id: 'replayBuffer-daily-add', obs: true, y: 512, data: list('replayBufferDaily', { op: 'addList', from: 'replayBufferToday' }) },
	{ id: 'daily-sort', y: 637, data: list(both('Daily'), { op: 'sort', formula: '{{item.score}}', order: 'high' }) },
	{ id: 'daily-per-game', y: 762, data: list(both('Daily'), { op: 'limitPer', field: 'game', count: '5' }) },
	{ id: 'slippiReplay-daily-limit', y: 887, data: list('slippiReplayDaily', { op: 'limit', count: ofToday('slippiReplay') }) },
	{ id: 'replayBuffer-daily-limit', obs: true, y: 1051, data: list('replayBufferDaily', { op: 'limit', count: ofToday('replayBuffer') }) },
	{ id: 'daily-shuffle', obs: true, y: 1215, data: list('replayBufferDaily', { op: 'shuffle' }), note: 'Daily: one random order for the clips, new after every game.' },
];

const SHOW: Step[] = [
	{ id: 'game-show', obs: true, y: 255, data: { type: 'setHighlightVideo', key: 'game', path: '{{replayBufferGame}}' }, note: 'The clips one after the other, over and over, until a game starts.' },
	{ id: 'set-show', obs: true, y: 380, data: { type: 'setHighlightVideo', key: 'set', path: '{{replayBufferSet}}' } },
	{ id: 'daily-show', obs: true, y: 505, data: { type: 'setHighlightVideo', key: 'daily', path: '{{replayBufferDaily}}' } },
	{ id: 'clean-up', obs: true, y: 630, data: { type: 'cleanUpClips', days: 1 }, note: 'Clips from before today go to the computer\'s trash. Only those this flow had OBS save, and none that has a star, is in a list or on an overlay. Remove this card to keep them all.' },
];

/**
 * Up to beta.100 the damage rule was called "damage", like the punish's own value: it read its last result (0), so damage
 * never counted. In every flow that has the card (copies and shared ones too), also with other numbers in it.
 */
export function upgradeHighlightsFlow(flow: Flow): Flow {
	const shipped = (n: FlowNode) => n.kind === 'action' && n.data.type === 'calculate' && n.data.key === 'damage' && /^min\(\{\{damage\}\}, [\d.]+\) \/ [\d.]+$/.test(n.data.formula ?? '');
	const rule = flow.nodes.find(shipped);
	if (!rule) return flow;
	// {{damage}} and damage, no text ("damage"), field (x.damage) or function. No lookbehind: older Safari can't read one.
	const rename = (text: string) => text?.replace(/(^|[^\w.'"])damage(?![\w.(])/g, '$1damagePoints');
	const renamed = (n: FlowNode): FlowNode =>
		n.kind !== 'action' ? n
		: n === rule ? ({ ...n, data: { ...n.data, key: 'damagePoints' } } as FlowNode)
		: n.data.type === 'calculate' ? { ...n, data: { ...n.data, formula: rename(n.data.formula) } }
		: n.data.type === 'clearValues' ? { ...n, data: { ...n.data, keys: rename(n.data.keys) } }
		: n;
	return { ...flow, nodes: flow.nodes.map(renamed) };
}

const ids = (steps: Step[]) => steps.map((s) => s.id);

/** Froggi's replays alone, or with OBS's clips too. Without OBS its cards go, the ones below move up, and the lists are the replays' only. */
function highlights(obs: boolean, about: string): Pick<Flow, 'nodes' | 'edges'> {
	const wanted = (steps: Step[]): Step[] => {
		let up = 0;
		return steps.flatMap((s, i) => {
			if (obs || !s.obs) return [{ ...s, ...(!obs && s.alone), y: s.y - up }];
			up += (steps[i + 1]?.y ?? s.y) - s.y;
			return [];
		});
	};
	// Side by side: a game starts, a punish is scored, it is kept, the best are picked, the day's, and they are shown.
	const columns = [START, SCORE, KEEP, PICK, DAILY, SHOW].map(wanted), [, score, keep, pick, daily, show] = columns.map(ids);
	const nodes: FlowNode[] = [{ id: 'about', kind: 'note', position: { x: 0, y: 0 }, data: { type: 'note', text: about } }, ...columns.flatMap((steps, i) => column(i * 690, steps))];
	return {
		nodes: obs ? nodes : (JSON.parse(JSON.stringify(nodes).replace(/, replayBuffer(Game|Set|Today|Daily)/g, '')) as FlowNode[]),
		edges: [
			...(obs ? chain('t-start', 'settings') : []),
			...chain('t-start', ...(obs ? ['empty'] : []), 'clear-game', 'new-set', 'clear-set'),
			...chain('t-set', 'clear-set'),
			...chain(...score, ...keep),
			...chain(...pick, ...daily),
			...show.flatMap((id) => chain('daily-shuffle', id)),
		],
	};
}

/** On from the start (user, 2026-12-28: "from the replays, not obs by default"): it needs no OBS, changes nothing there and saves no files. */
export const HIGHLIGHTS_FLOW: Flow = {
	id: HIGHLIGHTS_FLOW_ID,
	name: 'Highlights',
	enabled: true,
	...highlights(false, 'The best moments of your games, drawn from the replays. Every rule is a card you can change (or ask the AI assistant). Highlight Replay elements with the list slippiReplayGame, slippiReplaySet or slippiReplayDaily play them, and all of them are under Stream, Highlights.\n\nFor video clips from OBS too, add the example "Highlights with OBS clips".'),
};

/** The same with a video clip of each from OBS's replay buffer: an example to add. */
export const HIGHLIGHTS_WITH_CLIPS: Flow = {
	id: HIGHLIGHTS_FLOW_ID,
	name: 'Highlights',
	enabled: false,
	...highlights(true, 'Highlights for videos and replays. Every rule is a card you can change (or ask the AI assistant). Media elements named "game", "set" or "daily" play the replay-buffer clips; Highlight Replay elements with the list slippiReplayGame, slippiReplaySet or slippiReplayDaily redraw them from the replays (no OBS needed). Every highlight also goes into your library: Stream, Highlights.'),
};
