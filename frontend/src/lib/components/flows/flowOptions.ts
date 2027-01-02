// Relative imports: the MCP server uses `describe` too.
import type { MatchChange } from '../../models/types/startgg';
import { LiveStatsScene } from '../../models/enum';
import { REPLAY_FORMATS, type FlowAction, type FlowCondition, type FlowContext, type FlowNode, type FlowTokens, type FlowTrigger } from '../../models/types/flow';
import { WebhookEvent } from '../../models/types/webhook';
import { SENT_EXAMPLE } from '../../utils/appCall';
import { ASKS_AN_HOUR } from '../../utils/askAi';
import { fillTemplate, hasNoBody } from '../../utils/flowEngine';
import { namesIn } from '../../utils/flowList';
import { repeatText } from '../../utils/repeats';
import { textKey } from '../../utils/highlightReel';
import { versus } from '../../utils/lookUp';
import { SCENE_NAMES as SCENE_LABEL } from '../../utils/flowProblems';
import { isShared, sharedName } from '../../utils/sharedValues';
import type { KeyNames } from './keyText';

/** Events of the "Stage striking" trigger (a player's choice on their phone). */
export const STRIKE_EVENTS: { value: string; label: string }[] = [
	{ value: 'any', label: 'Any player choice' },
	{ value: 'all', label: 'Any change, also results' },
	{ value: 'rps', label: 'RPS picked' },
	{ value: 'order', label: 'Strike order chosen' },
	{ value: 'strike', label: 'Stage struck' },
	{ value: 'ban', label: 'Stage banned' },
	{ value: 'pick', label: 'Stage picked' },
	{ value: 'character', label: 'Character picked' },
	{ value: 'agreement', label: 'Stage agreement asked or answered' },
	{ value: 'change', label: 'Result, new set or another change' },
];

/** What a card of a source can be: one of its events, and that is the type in the flow. */
export interface CardEvent<T> {
	type: string;
	/** Under "What happens": "Takes damage". */
	label: string;
	make: () => T;
	/** Two events of one type ("Goes up", "Goes down") tell themselves apart by this. */
	is?: (data: T) => boolean;
	/** When it fires, if the type alone doesn't say it (else FIRES_WHEN). */
	fires?: string;
	/** From before: only a card that is one shows it. */
	isOld?: boolean;
}
/** A card in the picker: one per source, and what happens is chosen on the card. What a flow keeps is the event's type, so a flow
 *  from before, a shared one and one an AI wrote are as good as ever. */
export interface CardSource<T> {
	group: string;
	name: string;
	/** What is in it, muted beside its name. */
	hint: string;
	events: CardEvent<T>[];
}

/** What happens to a match on start.gg: on the card, and when that is. */
const MATCH_CHANGES: [MatchChange | 'any', string, string][] = [
	['finished', 'Match finished', 'start.gg has the result: Froggi sent it, or somebody entered it there.'],
	['called', 'Match called', 'The players are called to their match on start.gg.'],
	['started', 'Match started', 'A match is started on start.gg, or on your Dashboard.'],
	['score', 'Score changed', 'A game of a running match is entered on start.gg.'],
	['corrected', 'Result corrected', 'A match that had a result has another one now.'],
	['any', 'Any change', 'A match is called, started, finished or corrected, or its score changes.'],
];

export const WHEN: CardSource<FlowTrigger>[] = [
	{ group: 'Melee', name: 'Player', hint: 'damage, stocks, combos', events: [
		{ type: 'damageTaken', label: 'Takes damage', make: () => ({ type: 'damageTaken', player: 'any', minDamage: 0 }) },
		{ type: 'stockLost', label: 'Loses a stock', make: () => ({ type: 'stockLost', player: 'any' }) },
		{ type: 'comboHits', label: 'Combo reaches … hits', make: () => ({ type: 'comboHits', player: 'any', hits: 3 }) },
		{ type: 'sequence', label: 'Combo ends', make: () => ({ type: 'sequence', kind: 'combo', player: 'any' }), is: (d) => d.type === 'sequence' && d.kind === 'combo', fires: 'The opponent can move again after a combo, or is out.' },
		{ type: 'sequence', label: 'Punish ends', make: () => ({ type: 'sequence', kind: 'punish', player: 'any' }), fires: 'The opponent escapes, or loses the stock.' },
	] },
	{ group: 'Melee', name: 'Game', hint: 'starts, ends', events: [
		{ type: 'gameStart', label: 'Starts', make: () => ({ type: 'gameStart' }) },
		{ type: 'gameEnd', label: 'Ends', make: () => ({ type: 'gameEnd' }) },
	] },
	{ group: 'Melee', name: 'Rank', hint: 'goes up, goes down', events: [
		{ type: 'rankChange', label: 'Any change', make: () => ({ type: 'rankChange' }), is: (d) => d.type === 'rankChange' && !d.direction },
		{ type: 'rankChange', label: 'Goes up', make: () => ({ type: 'rankChange', direction: 'up' }), is: (d) => d.type === 'rankChange' && d.direction === 'up', fires: 'A ranked set brings a higher rank, like Gold 3 to Platinum 1.' },
		{ type: 'rankChange', label: 'Goes down', make: () => ({ type: 'rankChange', direction: 'down' }), fires: 'A ranked set brings a lower rank, like Platinum 1 to Gold 3.' },
	] },
	{ group: 'Melee', name: 'Dolphin', hint: 'connects, disconnects', events: [
		{ type: 'dolphinConnection', label: 'Connects', make: () => ({ type: 'dolphinConnection', connected: true }), is: (d) => d.type === 'dolphinConnection' && d.connected === true, fires: 'Froggi finds Dolphin.' },
		{ type: 'dolphinConnection', label: 'Disconnects', make: () => ({ type: 'dolphinConnection', connected: false }), is: (d) => d.type === 'dolphinConnection' && d.connected === false, fires: 'Dolphin is closed, or Froggi loses it.' },
		{ type: 'dolphinConnection', label: 'Connects or disconnects', make: () => ({ type: 'dolphinConnection' }) },
	] },
	{ group: 'Tournament', name: 'Set', hint: 'starts, ends', events: [
		{ type: 'setStart', label: 'Starts', make: () => ({ type: 'setStart' }) },
		{ type: 'setEnd', label: 'Ends', make: () => ({ type: 'setEnd' }) },
	] },
	{ group: 'Tournament', name: 'Stage striking', hint: 'strikes, bans, picks', events: STRIKE_EVENTS.map(({ value, label }) => ({
		type: 'strikeAction', label, make: () => ({ type: 'strikeAction', event: value }) as FlowTrigger, is: (d) => d.type === 'strikeAction' && (d.event ?? 'any') === value,
	})) },
	{ group: 'Tournament', name: 'start.gg', hint: 'match called, finished', events: [
		...MATCH_CHANGES.map(([what, label, fires]): CardEvent<FlowTrigger> => ({ type: 'startggMatch', label, fires, make: () => ({ type: 'startggMatch', what, which: 'mine' }), is: (d) => what === 'any' || (d.type === 'startggMatch' && d.what === what) })),
		{ type: 'resultConfirmed', label: 'Match finished or corrected', make: () => ({ type: 'resultConfirmed' }), isOld: true },
	] },
	{ group: 'Stream', name: 'OBS', hint: 'replays, scenes, recording', events: [
		{ type: 'obsReplaySaved', label: 'Replay saved', make: () => ({ type: 'obsReplaySaved' }) },
		{ type: 'obsSceneChange', label: 'Scene changes', make: () => ({ type: 'obsSceneChange' }) },
		{ type: 'obsStream', label: 'Stream starts', make: () => ({ type: 'obsStream', active: true }), is: (d) => d.type === 'obsStream' && d.active, fires: 'OBS goes live.' },
		{ type: 'obsStream', label: 'Stream stops', make: () => ({ type: 'obsStream', active: false }), fires: 'OBS stops streaming.' },
		{ type: 'obsRecord', label: 'Recording starts', make: () => ({ type: 'obsRecord', active: true }), is: (d) => d.type === 'obsRecord' && d.active, fires: 'OBS starts to record.' },
		{ type: 'obsRecord', label: 'Recording stops', make: () => ({ type: 'obsRecord', active: false }), fires: 'OBS has finished a recording, and its file is there.' },
	] },
	{ group: 'Stream', name: 'Froggi scene', hint: 'changes', events: [{ type: 'sceneChange', label: 'Changes', make: () => ({ type: 'sceneChange' }) }] },
	{ group: 'Other', name: 'Controller', hint: 'buttons held', events: [{ type: 'controllerCombo', label: 'Buttons held', make: () => ({ type: 'controllerCombo', buttons: { isLPressed: true, isRPressed: true } }) }] },
	{ group: 'Other', name: 'Another app', hint: 'calls', events: [{ type: 'appCall', label: 'Calls', make: () => ({ type: 'appCall', example: SENT_EXAMPLE }) }] },
	{ group: 'Other', name: 'Time', hint: 'repeats', events: [{ type: 'every', label: 'Repeats', make: () => ({ type: 'every', seconds: 30 }) }] },
];

export const AND: CardSource<FlowCondition>[] = [
	{ group: 'Any value', name: 'Compare values', hint: 'is, is more than, contains', events: [{ type: 'compare', label: 'Compare values', make: () => ({ type: 'compare', left: '', op: '==', right: '' }) }] },
	{ group: 'Melee', name: 'Player', hint: 'stocks, percent', events: [
		{ type: 'playerStocks', label: 'Stocks', make: () => ({ type: 'playerStocks', player: 'current', compare: '<=', value: 1 }) },
		{ type: 'playerPercent', label: 'Percent', make: () => ({ type: 'playerPercent', player: 'current', compare: '>=', value: 100 }) },
	] },
	{ group: 'Melee', name: 'Game', hint: 'format, mode', events: [
		{ type: 'gameFormat', label: 'Singles or doubles', make: () => ({ type: 'gameFormat', format: 'singles' }) },
		{ type: 'gameMode', label: 'Game mode', make: () => ({ type: 'gameMode', modes: ['local'] }) },
	] },
	{ group: 'Tournament', name: 'Stage striking', hint: 'phase', events: [{ type: 'strikePhase', label: 'Phase', make: () => ({ type: 'strikePhase', phase: 'stageBan' }) }] },
	{ group: 'Stream', name: 'OBS', hint: 'scene, live, recording', events: [
		{ type: 'obsScene', label: 'Scene', make: () => ({ type: 'obsScene', sceneName: '' }) },
		{ type: 'obsStreaming', label: 'Live', make: () => ({ type: 'obsStreaming', active: true }) },
		{ type: 'obsRecording', label: 'Recording', make: () => ({ type: 'obsRecording', active: true }) },
		{ type: 'obsReplayBuffer', label: 'Replay buffer', make: () => ({ type: 'obsReplayBuffer', active: true }) },
	] },
	{ group: 'Stream', name: 'Froggi scene', hint: 'is', events: [{ type: 'scene', label: 'Is', make: () => ({ type: 'scene', scene: LiveStatsScene.InGame }) }] },
];

export const THEN: CardSource<FlowAction>[] = [
	{ group: 'Stream', name: 'OBS', hint: 'scenes, recording, replays', events: [
		{ type: 'obsScene', label: 'Switch scene', make: () => ({ type: 'obsScene', sceneName: '' }) },
		{ type: 'obsToggleSource', label: 'Show or hide a source', make: () => ({ type: 'obsToggleSource', sourceName: '' }) },
		{ type: 'obsVolume', label: 'Set volume', make: () => ({ type: 'obsVolume', inputName: '', volume: 1 }) },
		{ type: 'obsSaveReplay', label: 'Save replay', make: () => ({ type: 'obsSaveReplay' }) },
		{ type: 'obsStartRecording', label: 'Start recording', make: () => ({ type: 'obsStartRecording' }) },
		{ type: 'obsStopRecording', label: 'Stop recording', make: () => ({ type: 'obsStopRecording', fileName: '' }) },
		{ type: 'obsPicture', label: 'Take a picture', make: () => ({ type: 'obsPicture', source: '' }) },
		{ type: 'obsReplayBufferSettings', label: 'Replay buffer settings', make: () => ({ type: 'obsReplayBufferSettings', seconds: 30, format: 'hybrid_mp4' }) },
	] },
	{ group: 'Stream', name: 'Overlay', hint: 'text, media, picture', events: [
		{ type: 'setText', label: 'Set text', make: () => ({ type: 'setText', key: 'title', text: '{{state.players.1.name}} vs {{state.players.2.name}}' }) },
		{ type: 'setHighlightVideo', label: 'Set media', make: () => ({ type: 'setHighlightVideo', key: 'game', path: '{{file}}', start: '', end: '' }) },
		{ type: 'setVideoVolume', label: 'Set media volume', make: () => ({ type: 'setVideoVolume', key: 'game', volume: 50 }) },
		{ type: 'overlayPicture', label: 'Take a picture', make: () => ({ type: 'overlayPicture', overlay: '' }) },
	] },
	{ group: 'Stream', name: 'Froggi scene', hint: 'switch', events: [{ type: 'setScene', label: 'Switch scene', make: () => ({ type: 'setScene', scene: LiveStatsScene.InGame }) }] },
	{ group: 'Stream', name: 'Highlights', hint: 'save, clean up', events: [
		{ type: 'saveHighlight', label: 'Save highlight', make: () => ({ type: 'saveHighlight', score: '{{damage}}', from: '{{startFrame}} - 150', to: '{{endFrame}} + 60', file: '' }) },
		{ type: 'cleanUpClips', label: 'Clean up clips', make: () => ({ type: 'cleanUpClips', days: 1 }) },
	] },
	{ group: 'Flow', name: 'Values', hint: 'calculate, list, clear', events: [
		{ type: 'calculate', label: 'Calculate', make: () => ({ type: 'calculate', key: 'total', formula: '' }) },
		{ type: 'list', label: 'List', make: () => ({ type: 'list', key: 'gameList', op: 'add', fields: [{ name: 'score', value: '' }] }) },
		{ type: 'clearValues', label: 'Clear values', make: () => ({ type: 'clearValues', keys: '' }) },
	] },
	{ group: 'Flow', name: 'Timer', hint: 'start, cancel', events: [
		{ type: 'timer', label: 'Start a timer', make: () => ({ type: 'timer', key: 'timer', seconds: 10 }) },
		{ type: 'cancelTimer', label: 'Cancel timer', make: () => ({ type: 'cancelTimer', key: 'timer' }) },
	] },
	{ group: 'Other', name: 'Web request', hint: 'send, ask another site', events: [{ type: 'httpPost', label: 'Web request', make: () => ({ type: 'httpPost', method: 'POST', url: 'https://', body: 'trigger' }) }] },
	{ group: 'Other', name: 'Ask AI', hint: 'write, decide', events: [{ type: 'askAi', label: 'Ask AI', make: () => ({ type: 'askAi', question: '', fields: [{ name: 'answer', kind: 'text' }], perHour: ASKS_AN_HOUR }) }] },
	{ group: 'Other', name: 'Look up in my games', hint: 'win rate, combos', events: [{ type: 'lookUp', label: 'Look up in my games', make: () => ({ type: 'lookUp', ...versus('Falco') }) }] },
	{ group: 'Other', name: 'Message', hint: 'in Froggi, in the log', events: [
		{ type: 'notify', label: 'In Froggi', make: () => ({ type: 'notify', message: 'Score {{state.score.1}}-{{state.score.2}}' }) },
		{ type: 'log', label: 'In the log', make: () => ({ type: 'log', message: 'Score {{state.score.1}}-{{state.score.2}}' }) },
	] },
];

type Data = { type: string };
/** The sources of a kind of card, and where a card is in them. */
export const SOURCES = { trigger: WHEN, condition: AND, action: THEN } as unknown as Record<'trigger' | 'condition' | 'action', CardSource<Data>[]>;
export function cardAt(kind: FlowNode['kind'], data: Data): { source: CardSource<Data>; event: CardEvent<Data> } | undefined {
	if (kind === 'note') return undefined;
	for (const source of SOURCES[kind]) {
		const event = source.events.find((e) => e.type === data.type && (!e.is || e.is(data)));
		if (event) return { source, event };
	}
	return undefined;
}
/** A card by what it is, not by what is on it: "OBS: Save replay", "Calculate", "Web request". */
export function cardName(kind: FlowNode['kind'], data: Data): string {
	const at = cardAt(kind, data);
	if (!at) return data.type;
	const { source: { name, events }, event } = at;
	return events.length === 1 ? name : ['Values', 'Timer', 'Highlights'].includes(name) ? event.label : `${name}: ${event.label}`;
}

export const COMPARE_OPS: { value: string; label: string }[] = [
	{ value: '==', label: 'is' }, { value: '!=', label: 'is not' }, { value: '>', label: 'is more than' }, { value: '>=', label: 'is at least' },
	{ value: '<', label: 'is less than' }, { value: '<=', label: 'is at most' }, { value: 'contains', label: 'contains' },
];
export const NUMBER_OPS = [{ value: '<=', label: 'At most' }, { value: '>=', label: 'At least' }, { value: '==', label: 'Exactly' }];
export const SCENES = Object.values(LiveStatsScene);
export { SCENE_LABEL };
export const STRIKE_PHASES: Record<string, string> = {
	charSelect: 'Characters for game 1',
	rps: 'Rock paper scissors',
	rpsResult: 'RPS winner chooses the order',
	striking: 'Striking stages',
	stageBan: 'Winner bans a stage',
	stagePick: 'Loser picks a stage',
	charLock: 'Winner picks a character',
	charPick: 'Loser picks a character',
	playing: 'Playing',
	setComplete: 'The set is over',
};
export const BUTTONS: { key: string; label: string }[] = [
	{ key: 'isAPressed', label: 'A' }, { key: 'isBPressed', label: 'B' }, { key: 'isXPressed', label: 'X' }, { key: 'isYPressed', label: 'Y' },
	{ key: 'isZPressed', label: 'Z' }, { key: 'isLPressed', label: 'L' }, { key: 'isRPressed', label: 'R' }, { key: 'isStartPressed', label: 'Start' },
	{ key: 'isDPadUpPressed', label: 'D↑' }, { key: 'isDPadDownPressed', label: 'D↓' }, { key: 'isDPadLeftPressed', label: 'D←' }, { key: 'isDPadRightPressed', label: 'D→' },
];
export const POST_BODIES: { value: string; label: string }[] = [
	{ value: 'trigger', label: 'The event that started the flow' },
	{ value: 'gameState', label: 'Game state snapshot' },
	{ value: 'custom', label: 'Your own text or JSON' },
	...Object.values(WebhookEvent).map((e) => ({ value: e, label: `Latest ${e} payload` })),
];

const who = (p?: string) => (p === 'current' ? 'You' : p === 'p1' ? 'Player 1' : p === 'p2' ? 'Player 2' : 'Any player');
/** "You lose" / "Player 1 loses", "Your stocks" / "Player 1's stocks". */
const does = (p: string | undefined, you: string, other: string) => `${who(p)} ${p === 'current' ? you : other}`;
const whose = (p?: string) => (p === 'current' ? 'Your' : `${who(p)}'s`);

/** Comparisons as people read them: "is" between texts, = between numbers. */
const OP: Record<string, string> = { '==': 'is', '!=': 'is not', '>=': '≥', '<=': '≤' };
const than = (op: string) => (op === '==' ? '=' : OP[op] ?? op);
/** Why an And card says no, with what is there now: "0 is not at least 100". */
export function whyNot(d: FlowCondition, ctx: FlowContext, tokens: FlowTokens): string {
	const filled = (text: unknown) => yesNo(fillTemplate(String(text ?? ''), tokens, '')).trim();
	switch (d.type) {
		case 'compare': {
			const left = filled(d.left) || 'Empty', right = filled(d.right) || 'empty', words = COMPARE_OPS.find((o) => o.value === d.op)?.label ?? d.op;
			return d.op === 'contains' ? `${left} doesn't contain ${right}` : d.op === '!=' ? `${left} is ${right}` : `${left} ${words.replace('is', 'is not')} ${right}`;
		}
		case 'gameFormat': return `This is ${ctx.isTeams ? 'doubles' : 'singles'}`;
		case 'gameMode': return ctx.mode ? `The game mode is ${ctx.mode}` : 'No game yet';
		case 'playerStocks':
		case 'playerPercent': {
			const slot = d.player === 'current' ? ctx.currentPlayerSlot : d.player === 'p1' ? 0 : 1, p = slot === undefined ? undefined : ctx.players[slot];
			const now = d.type === 'playerStocks' ? p?.stocks : p?.percent;
			return now === undefined ? 'No game now' : `${whose(d.player)} ${d.type === 'playerStocks' ? 'stocks' : 'percent'}: ${Math.round(now * 10) / 10}`;
		}
		case 'strikePhase': return ctx.strikePhase ? `It is at "${STRIKE_PHASES[ctx.strikePhase] ?? ctx.strikePhase}"` : 'No stage striking now';
		case 'scene': return ctx.scene ? `The scene is ${SCENE_LABEL[ctx.scene]}` : 'No scene yet';
		case 'obsScene': return ctx.obsScene ? `OBS shows "${ctx.obsScene}"` : 'OBS is not connected';
		case 'obsReplayBuffer': return `The replay buffer is ${d.active ? 'off' : 'on'}`;
		case 'obsStreaming': return d.active ? 'OBS is not live' : 'OBS is live';
		case 'obsRecording': return d.active ? 'OBS is not recording' : 'OBS is recording';
	}
}
const yesNo = (text: string) => (/^\s*true\s*$/i.test(text) ? 'yes' : /^\s*false\s*$/i.test(text) ? 'no' : text);

/** The folder on a picture card, by its own name. */
const savedIn = (folder?: string) => (folder?.trim() ? `, saved in "${folder.split(/[\\/]/).filter(Boolean).pop() ?? folder}"` : '');

/** The beginning of a long text, never half a {{key}} or word. */
const inShort = (text: string) => (text.length > 140 ? `${text.slice(0, 140).replace(/(\{\{[^{}]*|\s\S*)$/, '')}…` : text);

/** What a card does, in one line. {{keys}} stay in it: the canvas shows their names (keyHtml), the AI reads them as they are.
 *  A card knows an overlay by its id: `titleOf` gives the name people see. `names`: which of the flow's values are lists. */
export function describe(node: FlowNode, titleOf: (overlayId: string) => string | undefined = (id) => id, names?: KeyNames): string {
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const d = node.data as Record<string, any>;
	switch (d.type) {
		case 'sceneChange': return `Froggi scene changes${d.scene ? ` to ${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene}` : ''}`;
		case 'controllerCombo': return `Hold ${BUTTONS.filter((b) => (d.buttons as Record<string, boolean>)?.[b.key]).map((b) => b.label).join(' + ') || '…'}`;
		case 'gameStart': return 'Game starts';
		case 'gameEnd': return 'Game ends';
		case 'damageTaken': return `${does(d.player as string, 'take', 'takes')} ${d.minDamage ? `≥ ${d.minDamage}% ` : ''}damage`;
		case 'stockLost': return `${does(d.player as string, 'lose', 'loses')} a stock`;
		case 'rankChange': return d.direction ? `Rank goes ${d.direction}` : 'Rank changes';
		case 'comboHits': return `${whose(d.player as string)} combo reaches ${d.hits ?? '…'} hits`;
		case 'setStart': return 'Set starts';
		case 'setEnd': return 'Set ends';
		case 'resultConfirmed': return 'start.gg: Match finished';
		case 'startggMatch': return `start.gg: ${MATCH_CHANGES.find(([what]) => what === d.what)?.[1] ?? 'Any change'}${d.which === 'station' ? ', my station' : d.which === 'all' ? ', all matches' : ''}`;
		case 'obsReplaySaved': return 'OBS: Replay saved';
		case 'obsSceneChange': return `OBS: Scene changes${d.sceneName?.trim() ? ` to "${d.sceneName}"` : ''}`;
		case 'obsStream': return `OBS: Stream ${d.active ? 'starts' : 'stops'}`;
		case 'obsRecord': return `OBS: Recording ${d.active ? 'starts' : 'stops'}`;
		case 'obsStreaming': return d.active ? 'OBS is live' : 'OBS is not live';
		case 'obsRecording': return d.active ? 'OBS is recording' : 'OBS is not recording';
		case 'appCall': return 'Another app calls';
		case 'every': return repeatText(d.seconds);
		case 'setHighlightVideo': return d.path && names?.list?.(d.path) ? `Media "${d.key || 'game'}" plays the list ${d.path}` : d.path ? `Media "${d.key || 'game'}" shows ${d.path}${d.start || d.end ? `, from ${d.start || '0'} to ${d.end || 'the end'} s` : ''}` : `Clear media "${d.key || 'game'}"`;
		case 'setText': if (isShared(d.key)) return `${sharedName(d.key) || '…'} = ${d.text || 'empty'}`; return d.text ? `Text "${textKey(d.key)}" shows ${d.text}${d.isLive ? ', kept up to date' : ''}` : `Clear text "${textKey(d.key)}"`;
		case 'setVideoVolume': return `Media "${d.key || 'game'}" volume ${d.volume ?? 0}`;
		case 'askAi': return `Ask AI: ${inShort(String(d.question ?? '')) || '…'}`;
		case 'lookUp': return `Look up: ${d.about || '…'}`;
		case 'saveHighlight': return `Save highlight${d.score ? `, ${d.score} points` : ''}${d.from && d.to ? `, frames ${d.from} to ${d.to}` : ''}${d.file ? `, clip ${d.file}${d.start || d.end ? ` from ${d.start || '0'} to ${d.end || 'the end'} s` : ''}` : ''}`;
		case 'cleanUpClips': return `Clips nobody uses go to the trash ${d.days > 1 ? `after ${d.days} days` : 'the next day'}`;
		case 'calculate': return `${sharedName(d.key) || '…'} = ${d.formula || '…'}`;
		case 'clearValues': return `Clear ${namesIn(d.keys).map(sharedName).join(', ') || '…'}`;
		case 'sequence': return `${whose(d.player as string)} ${d.kind === 'combo' ? 'combo' : 'punish'} ends`;
		case 'list': {
			const fields = ((d.fields as { name: string; value: string }[] | undefined) ?? []).filter((f) => f.name).map((f) => `${f.name}: ${f.value}`).join(', ');
			const what =
				d.op === 'add' ? `add ${fields || '…'}`
				: d.op === 'addList' ? `add all of ${d.from || '…'}`
				: d.op === 'sort' ? `sort by ${d.formula || '…'}, ${d.order === 'low' ? 'lowest' : 'highest'} first`
				: d.op === 'filter' ? `keep where ${d.formula || '…'}`
				: d.op === 'map' ? `set ${d.field || '…'} to ${d.formula || '…'}`
				: d.op === 'limit' ? `keep the first ${d.count ?? 0}`
				: d.op === 'limitPer' ? `keep the first ${d.count ?? 0} per ${d.field || '…'}`
				: 'shuffle';
			return `${d.key || '…'}: ${what}`;
		}
		case 'obsReplayBufferSettings': return `Replay buffer ${d.seconds ? `${d.seconds} s` : ''}${d.seconds && d.format ? ', ' : ''}${d.format ? (REPLAY_FORMATS[d.format as string] ?? d.format) : ''}`;
		case 'strikeAction': return `Stage striking: ${STRIKE_EVENTS.find((e) => e.value === (d.event ?? 'any'))?.label ?? 'Any event'}`;
		case 'dolphinConnection': return d.connected === undefined ? 'Dolphin connects or disconnects' : d.connected ? 'Dolphin connects' : 'Dolphin disconnects';
		case 'setScene': return `Set Froggi scene to ${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene}`;
		case 'timer': return `Wait ${d.seconds ?? 0} s, named "${d.key || '…'}"`;
		case 'cancelTimer': return `Cancel timer "${d.key || '…'}"`;
		case 'gameMode': return `Mode is ${(d.modes as string[]).join(' / ')}`;
		case 'gameFormat': return d.format === 'doubles' ? 'Doubles games' : 'Singles games';
		case 'compare': return `If ${d.left || '…'} ${OP[d.op as string] ?? d.op} ${yesNo(String(d.right ?? '')) || (['==', '!='].includes(d.op) ? 'empty' : '…')}`;
		case 'notify': return `Message in Froggi: ${d.message || '…'}`;
		case 'log': return `Log: ${d.message || '…'}`;
		case 'scene': return `Froggi scene is ${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene}`;
		case 'playerStocks': return `${whose(d.player as string)} stocks ${than(d.compare as string)} ${d.value}`;
		case 'playerPercent': return `${whose(d.player as string)} percent ${than(d.compare as string)} ${d.value}`;
		case 'strikePhase': return `Phase: ${STRIKE_PHASES[d.phase as string] ?? d.phase}`;
		case 'obsScene': return node.kind === 'condition' ? `OBS scene is "${d.sceneName || '…'}"` : `Switch to "${d.sceneName || '…'}"`;
		case 'obsReplayBuffer': return `Replay buffer is ${d.active ? 'on' : 'off'}`;
		// Host only: an address often has a private part (and the canvas may be on stream).
		case 'httpPost': return `${(d.method || 'POST').toUpperCase()} ${(d.url as string)?.match(/^https?:\/\/((?:\{\{[^{}]*\}\}|[^/?#])+)|^\s*\{\{\s*secret\.\w+\s*\}\}/)?.slice(0, 2).reverse().find(Boolean)?.trim() || '…'}${(d.file as string)?.trim() && !hasNoBody(d.method as string) ? ', with a file' : ''}${(d.key as string)?.trim() ? `, saved as "${(d.key as string).trim()}"` : ''}`;
		case 'obsToggleSource': return `Toggle "${d.sourceName || '…'}"`;
		case 'obsVolume': return `Set volume of "${d.inputName || '…'}" to ${Math.round((d.volume as number) * 100)}%`;
		case 'obsSaveReplay': return 'Save the replay buffer';
		case 'overlayPicture': return `Picture of "${titleOf(d.overlay as string) || '…'}"${d.scene ? ` (${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene})` : ''}${savedIn(d.folder as string)}`;
		case 'obsStartRecording': return 'Start recording';
		case 'obsStopRecording': return `Stop recording${(d.fileName as string)?.trim() ? `, named ${d.fileName}` : ''}`;
		case 'obsPicture': return `Picture of ${d.source ? `"${d.source}"` : 'what viewers see'}${savedIn(d.folder as string)}`;
		case 'note': return (d.text as string) || '…';
	}
	return '';
}
