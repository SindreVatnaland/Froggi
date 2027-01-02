import { LiveStatsScene } from '../models/enum';
import { flattenState, isStateKey, isWholeState, SAMPLE_GAME_STATE, type FlowGameState } from './flowState';
import { wholeValue, withoutSent } from './flowWhole';
import { formulaKeys, formulaProblem, oneStage } from './formula';
import { fieldValue, namesIn, resolveIndexKey } from './flowList';
import { isShared, isSharedKey, sharedName } from './sharedValues';
import { SENT_EXAMPLE, SENT_KEY, sentValues } from './appCall';
import { answerAbout, inShort, KEY_INFO, RUN_KEY_INFO } from './flowKeys';
import { askAiProblems, cardsBefore, fieldNames, fieldsOf } from './askAi';
import { columnsOf, lookUpProblems } from './lookUp';
import { isRepeat, SHORTEST_WITH_AI } from './repeats';
import { answerKeys, answerLists, answerProblems } from './flowAnswer';
import type { WebhookProfile } from '../models/types/webhook';
import { asStored, hideSecrets, isAddress, nameFor, SECRET_NAME, secretsIn, webhookRequest, withFreeNames, withoutValues, type PutAway, type SecretInfo, type WebRequest } from './secrets';
import { CALC_KEY, FLOW_ERROR_ACTIONS, FLOW_RUN_KEYS, FLOW_TOKEN_ACTIONS, HANDS_ON, type Flow, type FlowAction, type FlowCompare, type FlowCompareOp, type FlowCondition, type FlowContext, type FlowEdge, type FlowEvent, type FlowEventWithTokens, type FlowNode, type FlowPlayer, type FlowTokens, type FlowTrigger } from '../models/types/flow';

const playerMatches = (wanted: FlowPlayer | undefined, player: 1 | 2, isCurrentPlayer: boolean) =>
	!wanted || wanted === 'any' || (wanted === 'current' ? isCurrentPlayer : wanted === `p${player}`);

export function triggerMatches(trigger: FlowTrigger, event: FlowEvent): boolean {
	if (trigger.type !== event.type) return false;
	switch (trigger.type) {
		case 'sceneChange':
			return !trigger.scene || trigger.scene === (event as Extract<FlowEvent, { type: 'sceneChange' }>).scene;
		case 'controllerCombo': {
			const pressed = (event as Extract<FlowEvent, { type: 'controllerCombo' }>).buttons;
			const wanted = Object.entries(trigger.buttons).filter(([, on]) => on);
			return wanted.length > 0 && wanted.every(([button]) => pressed[button as keyof typeof pressed]);
		}
		case 'damageTaken': {
			const e = event as Extract<FlowEvent, { type: 'damageTaken' }>;
			return playerMatches(trigger.player, e.player, e.isCurrentPlayer) && e.damage >= (trigger.minDamage ?? 0);
		}
		case 'stockLost': {
			const e = event as Extract<FlowEvent, { type: 'stockLost' }>;
			return playerMatches(trigger.player, e.player, e.isCurrentPlayer);
		}
		case 'sequence': {
			const e = event as Extract<FlowEvent, { type: 'sequence' }>;
			return (trigger.kind ?? 'punish') === e.kind && playerMatches(trigger.player, e.player, e.isCurrentPlayer);
		}
		case 'comboHits': {
			const e = event as Extract<FlowEvent, { type: 'comboHits' }>;
			return trigger.hits === e.hits && playerMatches(trigger.player, e.player, e.isCurrentPlayer);
		}
		case 'rankChange':
			return !trigger.direction || trigger.direction === (event as Extract<FlowEvent, { type: 'rankChange' }>).direction;
		case 'obsSceneChange':
			return !trigger.sceneName?.trim() || trigger.sceneName === (event as Extract<FlowEvent, { type: 'obsSceneChange' }>).sceneName;
		case 'obsStream':
		case 'obsRecord':
			return trigger.active === (event as Extract<FlowEvent, { type: 'obsStream' | 'obsRecord' }>).active;
		case 'strikeAction': {
			const happened = (event as Extract<FlowEvent, { type: 'strikeAction' }>).event;
			if (trigger.event === 'all') return true;
			if (!trigger.event || trigger.event === 'any') return happened !== 'change'; // any player choice
			return trigger.event === happened;
		}
		case 'resultConfirmed':
			return !!trigger.late || !(event as Extract<FlowEvent, { type: 'resultConfirmed' }>).late;
		case 'startggMatch': {
			const { what, isMine, isHere, late } = event as Extract<FlowEvent, { type: 'startggMatch' }>, { which = 'mine' } = trigger;
			return ['any', what].includes(trigger.what) && (which === 'all' || (which === 'station' ? isHere : isMine && (!late || !!trigger.late)));
		}
		case 'dolphinConnection':
			return trigger.connected === undefined || trigger.connected === (event as Extract<FlowEvent, { type: 'dolphinConnection' }>).connected;
		default:
			return true; // gameStart / gameEnd… — no options
	}
}

const compare = (a: number | undefined, op: FlowCompare, b: number) =>
	a !== undefined && (op === '<=' ? a <= b : op === '>=' ? a >= b : a === b);

const slotOf = (player: 'p1' | 'p2' | 'current', ctx: FlowContext) =>
	player === 'current' ? ctx.currentPlayerSlot : player === 'p1' ? 0 : 1;

const isNumber = (v: string) => v.trim() !== '' && !isNaN(Number(v));
/** People read yes / no, a value is true / false: beside one of those, yes and no mean the same. */
const yesNo = (v: string, other: string) => (/^\s*(true|false)\s*$/i.test(other) ? v.replace(/^\s*yes\s*$/i, 'true').replace(/^\s*no\s*$/i, 'false') : v);
/** Dates and times compare as text, so what is typed without its zeros gets them: "2026-12-6 9:00" is "2026-12-06 09:00". */
const zeros = (v: string) => (/^(\d{4}-\d\d?-\d\d?)?( ?\d\d?:\d\d)?$/.test(v.trim()) ? v.trim().replace(/\b\d\b/g, '0$&') : v);
export function compareValues(first: string, op: FlowCompareOp, second: string): boolean {
	const [left, right] = [yesNo(first, second), yesNo(second, first)].map(oneStage).map(zeros);
	// Also as they are: "N64" is a part of Slippi's "Dream Land N64".
	if (op === 'contains') return [[left, right], [first, second]].some(([a, b]) => a.toLowerCase().includes(b.toLowerCase()));
	const numeric = isNumber(left) && isNumber(right);
	const a = numeric ? Number(left) : left.toLowerCase();
	const b = numeric ? Number(right) : right.toLowerCase();
	switch (op) {
		case '==': return a === b;
		case '!=': return a !== b;
		case '<': return a < b;
		case '<=': return a <= b;
		case '>': return a > b;
		case '>=': return a >= b;
	}
}

/** `tokens` = the trigger's keys + {{state.…}} (filled into compare conditions). */
export function conditionPasses(condition: FlowCondition, ctx: FlowContext, tokens: FlowTokens = {}): boolean {
	switch (condition.type) {
		case 'gameMode':
			return !!ctx.mode && condition.modes.includes(ctx.mode);
		case 'gameFormat':
			return condition.format === (ctx.isTeams ? 'doubles' : 'singles');
		case 'compare':
			return compareValues(fillTemplate(String(condition.left ?? ''), tokens, ''), condition.op, fillTemplate(String(condition.right ?? ''), tokens, ''));
		case 'scene':
			return ctx.scene === condition.scene;
		case 'playerStocks':
		case 'playerPercent': {
			const slot = slotOf(condition.player, ctx);
			if (slot === undefined) return false;
			const p = ctx.players[slot];
			return compare(condition.type === 'playerStocks' ? p?.stocks : p?.percent, condition.compare, condition.value);
		}
		case 'strikePhase':
			return ctx.strikePhase === condition.phase;
		case 'obsScene':
			return !!ctx.obsScene && ctx.obsScene === condition.sceneName;
		case 'obsReplayBuffer':
			return !!ctx.replayBufferActive === condition.active;
		case 'obsStreaming':
			return !!ctx.obsLive?.streaming === condition.active;
		case 'obsRecording':
			return !!ctx.obsLive?.recording === condition.active;
	}
}

/** One action to run, with its node (a Timer card's node is where its delayed path continues). */
export interface FlowStep {
	nodeId: string;
	action: FlowAction;
	/** The line that led there. */
	edge?: string;
}
/** What the way through a flow passes besides its actions: a When card that fired (`holds` null), an And card and what it said. */
export interface FlowPassed {
	nodeId: string;
	edge?: string;
	holds: boolean | null;
}
/** The whole way, in its order. */
export type FlowWay = (FlowStep | FlowPassed)[];
const isStep = (at: FlowStep | FlowPassed): at is FlowStep => 'action' in at;

/** What an action's result picks among its outputs (see FlowEdge.sourceHandle). */
export type FlowOutcome = 'continue' | 'error';

/** Must the walk wait for this action's result before going on? (Timer: its time; yes/no and
 *  failing actions: their result; Calculate cards: their new {{key}}.) */
export const waitsForResult = (action: FlowAction) =>
	action.type === 'timer' || (action.type === 'setText' && isShared(action.key)) || FLOW_ERROR_ACTIONS.includes(action.type) || FLOW_TOKEN_ACTIONS.includes(action.type);

/**
 * Walk the graph from the given nodes' outputs: condition cards follow Yes or No, action cards are
 * collected, and the walk goes on past an action right away only when it can't change anything for the
 * cards after it (notify, log, set scene…). Other actions stop the walk — stepsAfter continues from them
 * with their result. Each action runs at most once per walk.
 */
type EdgeFilter = (e: FlowEdge) => boolean;
/** Plain outputs: the right-hand handle (no sourceHandle) — a condition's Yes, an action's Continue. */
const plain: EdgeFilter = (e) => (e.sourceHandle ?? 'true') === 'true';

function walkFrom(flow: Flow, starts: { id: string; filter: EdgeFilter; isWhen?: boolean }[], ctx: FlowContext, tokens: FlowTokens): FlowWay {
	const byId = new Map(flow.nodes.map((n) => [n.id, n]));
	const way: FlowWay = [];
	const visited = new Set<string>();
	const walk = (id: string, filter: EdgeFilter) => {
		for (const edge of flow.edges) {
			if (edge.source !== id || !filter(edge)) continue;
			const node = byId.get(edge.target);
			if (!node || visited.has(node.id)) continue;
			visited.add(node.id);
			if (node.kind === 'condition') {
				const holds = conditionPasses(node.data, ctx, tokens);
				way.push({ nodeId: node.id, edge: edge.id, holds });
				walk(node.id, (e) => (e.sourceHandle ?? 'true') === (holds ? 'true' : 'false'));
			} else if (node.kind === 'action') {
				way.push({ nodeId: node.id, action: node.data, edge: edge.id });
				if (!waitsForResult(node.data)) walk(node.id, plain);
			}
		}
	};
	for (const { id, filter, isWhen } of starts) {
		if (isWhen) way.push({ nodeId: id, holds: null });
		walk(id, filter);
	}
	return way;
}

/** What this event runs: the flow must be enabled, then from every matching When card. `tokens` = what its And cards read,
 *  only asked for when one matches. (Legacy flow.format is migrated to a condition by migrateFlow.) */
export function wayToRun(flow: Flow, event: FlowEventWithTokens, ctx: FlowContext, tokens = (): FlowTokens => event.tokens ?? {}): FlowWay {
	if (!flow.enabled) return [];
	const triggers = flow.nodes.filter((n) => n.kind === 'trigger' && (!event.card || n.id === event.card) && triggerMatches(n.data, event)).map((n) => ({ id: n.id, filter: () => true, isWhen: true }));
	return triggers.length ? walkFrom(flow, triggers, ctx, tokens()) : [];
}

/** What runs after an action that waited: a Timer fired (outcome undefined → its Continue), or the
 *  action's result picked an output. Conditions on the way are checked now (with the current keys). */
export function wayAfter(flow: Flow, nodeId: string, ctx: FlowContext, tokens: FlowTokens = {}, outcome: FlowOutcome = 'continue'): FlowWay {
	if (!flow.enabled) return [];
	const filter: EdgeFilter = outcome === 'continue' ? plain : (e) => e.sourceHandle === outcome;
	return walkFrom(flow, [{ id: nodeId, filter }], ctx, tokens);
}

/** Only the actions of it. */
export const stepsToRun = (...of: Parameters<typeof wayToRun>): FlowStep[] => wayToRun(...of).filter(isStep);
export const stepsAfter = (...of: Parameters<typeof wayAfter>): FlowStep[] => wayAfter(...of).filter(isStep);

/** The actions an event runs right away (up to and including cards that wait for a result). */
export function actionsToRun(flow: Flow, event: FlowEventWithTokens, ctx: FlowContext): FlowAction[] {
	return stepsToRun(flow, event, ctx).map((s) => s.action);
}

/** Every card there is: an AI can make one up, and its flow would be on and never run. */
export const CARDS: { trigger: Record<FlowTrigger['type'], unknown>; condition: Record<FlowCondition['type'], 1>; action: Record<FlowAction['type'], 1> } = {
	trigger: KEY_INFO,
	condition: { gameMode: 1, gameFormat: 1, compare: 1, scene: 1, playerStocks: 1, playerPercent: 1, strikePhase: 1, obsScene: 1, obsReplayBuffer: 1, obsStreaming: 1, obsRecording: 1 },
	action: {
		httpPost: 1, setHighlightVideo: 1, setText: 1, list: 1, clearValues: 1, calculate: 1, askAi: 1, lookUp: 1, setVideoVolume: 1, obsReplayBufferSettings: 1, setScene: 1, timer: 1, cancelTimer: 1, notify: 1, log: 1,
		obsScene: 1, obsToggleSource: 1, obsVolume: 1, obsSaveReplay: 1, overlayPicture: 1, obsPicture: 1, obsStartRecording: 1, obsStopRecording: 1, saveHighlight: 1, cleanUpClips: 1,
	},
};
const WORDS = { trigger: 'When', condition: 'And', action: 'Then' };

/** Light validation for flows coming from the editor or the AI assistant. Returns problems (empty = ok). */
export function validateFlow(flow: Flow): string[] {
	const problems: string[] = [];
	if (!flow.name?.trim()) problems.push('Give the flow a name');
	if (!flow.nodes.some((n) => n.kind === 'trigger')) problems.push('Add a When card');
	if (!flow.nodes.some((n) => n.kind === 'action')) problems.push('Add a Then card');
	const ids = new Set(flow.nodes.map((n) => n.id));
	for (const e of flow.edges) {
		if (!ids.has(e.source) || !ids.has(e.target)) problems.push(`Edge ${e.id} points at a missing node`);
		const target = flow.nodes.find((n) => n.id === e.target);
		if (target?.kind === 'trigger') problems.push('Nothing can lead into a When card');
	}
	if (ids.size < flow.nodes.length) problems.push(`Two cards share an id: ${[...new Set(flow.nodes.map((n) => n.id).filter((id, i, all) => all.indexOf(id) !== i))].join(', ')}`);
	const isKnown = knownKeyCheck(flow);
	for (const n of flow.nodes) {
		const cards = n.kind === 'note' ? [n.data.type] : Object.keys(CARDS[n.kind] ?? {}), scenes: string[] = Object.values(LiveStatsScene);
		if (n.kind !== 'note' && !cards.includes(n.data.type)) problems.push(`There is no ${WORDS[n.kind]} card "${n.data.type}". There are: ${cards.join(', ')}`);
		if ('scene' in n.data && n.data.scene && !scenes.includes(n.data.scene)) problems.push(`There is no scene "${n.data.scene}". There are: ${scenes.join(', ')}`);
		if (n.kind === 'action' && n.data.type === 'httpPost' && !isAddress(n.data.url)) problems.push('The web request needs an address (https://…)');
		// A time: a number over 0, or a formula (checked when it runs) — e.g. {{clips.first.seconds}}.
		if (n.kind === 'action' && n.data.type === 'timer' && (!n.data.key?.trim() || (typeof n.data.seconds === 'number' ? !(n.data.seconds > 0) : !String(n.data.seconds ?? '').trim()))) problems.push('The timer needs a name and a time over 0 seconds');
		if (n.kind === 'action' && n.data.type === 'cancelTimer' && !n.data.key?.trim()) problems.push('Cancel timer needs the name of a timer');
		if (n.kind === 'action' && n.data.type === 'overlayPicture' && !n.data.overlay) problems.push('Choose the overlay to take a picture of');
		if (n.kind === 'action' && 'folder' in n.data && n.data.folder?.trim() && !/^(\/|\\\\|[a-z]:[\\/])/i.test(n.data.folder.trim())) problems.push('The folder for the picture needs its whole path');
		if (n.kind === 'action' && ((n.data.type === 'calculate' && n.data.key?.trim() === 'secret') || (n.data.type === 'list' && listsOf(n).includes('secret')))) problems.push('The name "secret" is taken by stored passwords and tokens');
		if (n.kind === 'action' && [n.data.type === 'calculate' ? n.data.key?.trim() : '', ...listsOf(n)].includes('shared')) problems.push('The name "shared" is taken by the values all flows share');
		if (n.kind === 'action' && n.data.type === 'setText' && isShared(n.data.key) && !isSharedKey(n.data.key)) problems.push(`Set text needs a name for all flows (letters, digits, _): "${sharedName(n.data.key)}"`);
		if (n.kind === 'action' && n.data.type === 'calculate' && !(isShared(n.data.key) ? isSharedKey(n.data.key) : CALC_KEY.test(n.data.key ?? ''))) problems.push(`Calculate needs a name (letters, digits, _): "${sharedName(n.data.key)}"`);
		if (n.kind === 'action' && n.data.type === 'calculate' && !n.data.formula?.trim()) problems.push(`Calculate ${sharedName(n.data.key)} needs a formula`);
		if (n.kind === 'action' && n.data.type === 'list') {
			const d = n.data;
			if (!listsOf(n).length || listsOf(n).some((key) => !CALC_KEY.test(key))) problems.push(`List needs a name (letters, digits, _), or several with commas: "${d.key ?? ''}"`);
			if (d.op === 'add' && !(d.fields ?? []).some((f) => f.name?.trim())) problems.push(`List ${d.key}: add needs at least one field`);
			for (const f of d.op === 'add' ? d.fields ?? [] : []) if (f.name?.trim() && !CALC_KEY.test(f.name.trim())) problems.push(`List ${d.key}: field name "${f.name}" (letters, digits, _)`);
			if (d.op === 'addList' && !/^[A-Za-z_]\w*(\.\w+)*$/.test(d.from ?? '')) problems.push(`List ${d.key}: name the list to add from`);
			if ((d.op === 'limit' || d.op === 'limitPer') && !String(d.count ?? '').trim()) problems.push(`List ${d.key}: how many to keep`);
			if (d.op === 'limitPer' && !d.field?.trim()) problems.push(`List ${d.key}: name the field to group by`);
			if (d.op === 'map' && !CALC_KEY.test(d.field ?? '')) problems.push(`List ${d.key}: name the field to set`);
			if ((d.op === 'sort' || d.op === 'filter' || d.op === 'map') && !d.formula?.trim()) problems.push(`List ${d.key}: ${d.op} needs a formula`);
		}
		if (n.kind === 'action' && n.data.type === 'saveHighlight' && !n.data.file?.trim() && !(String(n.data.from ?? '').trim() && String(n.data.to ?? '').trim())) problems.push('Save highlight needs its first and last frame, or its clip');
		if (n.kind === 'action' && n.data.type === 'cleanUpClips' && !(Number.isInteger(n.data.days) && n.data.days >= 1)) problems.push('Clean up clips keeps them for a whole number of days, at least 1');
		if (n.kind === 'action' && n.data.type === 'askAi') problems.push(...askAiProblems(n.data, calcKeys(flow)));
		if (n.kind === 'action' && n.data.type === 'lookUp') problems.push(...lookUpProblems(n.data, calcKeys(flow)));
		if (n.kind === 'action' && n.data.type === 'httpPost') problems.push(...answerProblems(n.data, [...calcKeys(flow), ...flow.nodes.flatMap((o) => (o.kind === 'trigger' ? tokensOf(o.data).map((k) => k.split('.')[0]) : o.kind === 'action' && o.data.type !== 'httpPost' ? handsOn(o.data) : []))]));
		if (n.kind === 'trigger' && n.data.type === 'every' && !isRepeat(n.data.seconds)) problems.push('Repeats: choose between 1 second and 24 hours');
		if (n.kind === 'action' && n.data.type === 'askAi' && flow.nodes.some((w) => w.kind === 'trigger' && w.data.type === 'every' && w.data.seconds < SHORTEST_WITH_AI && cardsBefore(flow.edges, n.id).has(w.id))) problems.push('Repeats: with an Ask AI card, choose at least a minute');
		if (n.kind === 'trigger' && n.data.type === 'comboHits' && !(Number.isInteger(n.data.hits) && n.data.hits >= 2 && n.data.hits <= 50)) problems.push('A combo can reach 2 to 50 hits');
		if (n.kind === 'action' && n.data.type === 'clearValues') {
			const keys = namesIn(n.data.keys);
			if (!keys.length) problems.push('Clear values needs the names to clear');
			const known = new Set(calcKeys(flow));
			for (const k of keys) if (!known.has(k) && !isShared(k)) problems.push(`Clear values: no Calculate or List card in this flow sets "${k}"`);
		}
		for (const f of n.kind === 'action' ? formulasOf(n.data) : []) {
			const problem = f.trim() ? formulaProblem(f, isKnown) : null;
			if (problem) problems.push(problem);
		}
		if (n.kind === 'action' && (n.data.type === 'notify' || n.data.type === 'log') && !n.data.message?.trim()) problems.push('Message needs a text');
		if (n.kind === 'action' && n.data.type === 'httpPost' && n.data.method && !/^[A-Za-z]+$/.test(n.data.method)) problems.push('Request method may only use letters (e.g. PUT, PATCH, DELETE)');
		if (n.kind === 'action' && n.data.type === 'httpPost' && n.data.oauth) {
			if (!isAddress(n.data.oauth.tokenUrl)) problems.push('OAuth needs a http(s) token URL');
			if (!n.data.oauth.clientId?.trim()) problems.push('OAuth needs a client ID');
		}
		if (n.kind === 'action' && n.data.type === 'httpPost' && n.data.headers?.some((h) => !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(h.name ?? ''))) problems.push('Header names may only use letters, numbers and - _ .');
		// Formulas may also name keys JavaScript-style (total, item.score) — check those too.
		const formulas = n.kind === 'action' ? formulasOf(n.data) : [];
		const missing = [...nodeTexts(n).flatMap((t) => templateKeys(t)), ...formulas.flatMap((f) => (f.trim() ? formulaKeys(f) : []))].filter((k) => !isKnown(k));
		const isSecret = (k: string) => k.startsWith('secret.') && SECRET_NAME.test(k.slice(7));
		const unknown = missing.filter((k) => !isSecret(k));
		if (unknown.length < missing.length && !(n.kind === 'action' && n.data.type === 'httpPost')) problems.push('Secrets only work in "Web request"');
		const whole = [...formulas.flatMap((f) => (f.trim() ? formulaKeys(f) : [])), ...(n.kind === 'action' && n.data.type === 'lookUp' ? templateKeys(n.data.sql) : [])].find(isWholeState);
		if (whole) problems.push(`{{${whole}}} is a whole group, and this card needs one value of it`);
		// As in JavaScript, but a text has no second key (a formula does), and without a secret nothing may be sent.
		const texts = nodeTexts(n).filter((t) => t && !formulas.includes(t));
		// Not only a text that starts like one: with a list "clips", clips.first.file is a value and clips.mp4 a file.
		const isValue = (t = '') => t.includes('.') && isKnown(t) && (/^\w+(\.(\d+|first|last)\.|\.count$|\[)/.test(t) || !isKnown(`${t.split('.')[0]}.-`));
		const asText = texts.map((t) => t.match(/\{\{[^{}]*\?\?\s*(\{\{[^{}]*\}\})/)?.[1]).find(Boolean) ?? texts.flatMap((t) => [...t.matchAll(KEY_RE)].map((m) => m[2]?.trim())).find(isValue);
		if (asText) problems.push(`"${asText}" after ?? is used as a text, not as a value`);
		else if (texts.some((t) => /\{\{\s*(?!secret\.)[\w.\u00C0-\u1FFF\u3040-\uFFEF]+(\[-?\w+\][\w.]*)*\s*\?\?/.test(t.replace(KEY_RE, '')))) problems.push("What comes after ?? can't have {, } or a line break in it");
		if (n.kind !== 'note' && /\{\{\s*secret\.\w+\s*\?\?/.test(JSON.stringify(n.data))) problems.push("A secret can't have a text after ??");
		if (unknown.length) problems.push(`Unknown value${new Set(unknown).size > 1 ? 's' : ''}: ${[...new Set(unknown)].map((k) => `{{${k}}}`).join(', ')}`);
	}
	return problems;
}

/** The keys each When card hands on, the most useful first (utils/flowKeys.ts has what they mean). */
export const TRIGGER_TOKENS = Object.fromEntries(Object.entries(KEY_INFO).map(([type, keys]) => [type, Object.keys(keys)])) as Record<FlowTrigger['type'], string[]>;
/** Those of one card: what another app sends is up to that app, so its example says it. */
const tokensOf = (d: FlowTrigger): string[] => [...(d.type === 'appCall' ? Object.keys(exampleOf(d)) : []), ...(TRIGGER_TOKENS[d.type] ?? [])];
/** What a call would hand on, from the card's example. */
export const exampleOf = (d: Extract<FlowTrigger, { type: 'appCall' }>): FlowTokens => {
	const text = d.example ?? SENT_EXAMPLE, [, query, body] = text.match(/^\?(.*)\n?([^]*)$/) ?? []; // "?song=Lava" in the first line: from the address
	return query === undefined ? sentValues(text) : sentValues(body, undefined, Object.fromEntries(new URLSearchParams(query)));
};
/** Those of "A punish or combo ends" (flowService.sequenceTokens). Win chance in percent for the attacker's side. */
export const SEQUENCE_KEYS = TRIGGER_TOKENS.sequence;

/** The formulas a card runs. */
const formulasOf = (d: FlowAction): string[] => {
	if (d.type === 'calculate') return [d.formula ?? ''];
	if (d.type === 'timer') return [String(d.seconds ?? '')];
	if (d.type === 'setHighlightVideo') return [String(d.start ?? ''), String(d.end ?? '')];
	if (d.type === 'saveHighlight') return [d.score, d.from, d.to, d.start, d.end].map((formula) => String(formula ?? ''));
	if (d.type !== 'list') return [];
	return ['sort', 'filter', 'map'].includes(d.op) ? [d.formula ?? ''] : ['limit', 'limitPer'].includes(d.op) ? [String(d.count ?? '')] : [];
};

/** Methods that never carry a body. */
export const hasNoBody = (method: string | undefined) => /^(GET|HEAD)$/i.test(method ?? 'POST');

/** {{key}}, {{a.b.1}}, {{shared.Mål}}, and list positions {{list[-1].score}}. The second part of {{key ?? text}} is used while the key is
 *  empty. A secret has none: without its value nothing may be sent. */
export const KEY_RE = /\{\{\s*(?!secret\.\w+\s*\?\?)([\w.\u00C0-\u1FFF\u3040-\uFFEF]+(?:\[(?:-?\d+|[A-Za-z_]\w*)\][\w.]*)*)\s*(?:\?\?([^{}\r\n]*))?\}\}/g;
/** The two parts of a KEY_RE match as they are stored. */
export const keyInside = (key: string, other?: string) => (other === undefined ? key : `${key} ?? ${other.trim()}`);

/** Fill {{key}} placeholders. Strings are inserted as-is (put quotes in the template for JSON strings).
 *  `missing` = what an unknown/empty key becomes, when it doesn't say so itself (or a function that gets the template up to there). `secret` = the value of a {{secret.name}}, only
 *  given for web requests: anywhere else the key stays as text. One pass, so a key inside a value is never filled: a value
 *  can come from outside (a chat message, a player's tag) and must not get a secret. */
export function fillTemplate(template: string, tokens: FlowTokens = {}, missing: string | ((before: string) => string) = 'null', encode?: (v: string) => string, secret?: (name: string) => string): string {
	return template.replace(KEY_RE, (whole, key: string, other: string | undefined, at: number) => {
		if (key.startsWith('secret.')) return secret?.(key.slice(7)) ?? whole;
		const name = resolveIndexKey(key, tokens), value = tokens[name] ?? (name in tokens ? null : wholeValue(name, tokens));
		const text = (value === null || value === '') && other !== undefined ? other.trim() : String(value ?? (typeof missing === 'string' ? missing : missing(template.slice(0, at))));
		return encode ? encode(text) : text;
	});
}

/** SQL with its {{keys}} as bound values (?), so what a player is called is never read as SQL. A key may stand in quotes, as people
 *  write it; a text whose keys are all empty is empty too, or LIKE '%{{name}}%' would find everybody. */
export function fillSql(sql: string, tokens: FlowTokens = {}): { sql: string; values: (string | number | null)[] } {
	const valueOf = (key: string, other?: string) => {
		const own = tokens[resolveIndexKey(key, tokens)] ?? '';
		const value = own === '' && other !== undefined ? fieldValue(other) : own;
		return typeof value === 'boolean' ? Number(value) : value === '' ? null : value;
	};
	const values: (string | number | null)[] = [];
	const bind = (value: string | number | null) => (values.push(value), '?');
	const parts = new RegExp(`('(?:[^']|'')*')|(--[^\\n]*|/\\*[^]*?\\*/)|${KEY_RE.source}`, 'g');
	return {
		sql: sql.replace(parts, (part, text?: string, comment?: string, key?: string, other?: string) => {
			if (comment) return ' ';
			if (!text) return bind(valueOf(key!, other));
			const inside = [...text.matchAll(KEY_RE)].map((m) => valueOf(m[1], m[2]));
			if (!inside.length) return part;
			return bind(inside.every((v) => v === null) ? null : text.slice(1, -1).replace(/''/g, "'").replace(KEY_RE, () => String(inside.shift() ?? '')));
		}),
		values,
	};
}

export const isJson = (text: string) => {
	try {
		JSON.parse(text);
		return true;
	} catch {
		return false;
	}
};

/** An own body of a web request, filled. An empty value is null where a JSON value stands ({"score": {{score}}}, also when only a
 *  part of the body is JSON, and in JSON or a query that is a text of it) and nothing in a text, so nobody reads "Lost: null".
 *  In JSON a value stays inside its text, whatever is in it: a quotation mark in a player's name ends nothing. */
export function fillBody(template: string, tokens: FlowTokens = {}, secret?: (name: string) => string): string {
	const unescaped = (text: string) => text.replace(/\\([^])/g, (_, c: string) => (/["\\/]/.test(c) ? c : ' '));
	const isValue = (before: string, inText = false): boolean => {
		const outside = before.replace(/"(?:[^"\\]|\\[^])*"/g, ''); // without the texts in it
		const text = /"((?:[^"\\]|\\[^])*)$/.exec(outside)?.[1]; // the one it stands in
		if (text !== undefined) return isValue(unescaped(text), true);
		if (!/[:,[]\s*$/.test(outside)) return false;
		const isOpen = (open: string, close: string) => outside.split(open).length > outside.split(close).length;
		return isOpen('{', '}') || (!inText && isOpen('[', ']')); // people write "[{{tag}}] {{name}}" in a text
	};
	// Every key becomes a mark first: JSON is read with nothing filled in, and no value is looked at again.
	const keys: { value: string; empty: string }[] = [];
	const marked = template.replace(KEY_RE, (whole, _key, _other, at: number) => {
		const empty = isValue(template.slice(0, at)) ? 'null' : '';
		return `\uE000${keys.push({ empty, value: fillTemplate(whole, tokens, empty, undefined, secret) }) - 1}\uE000`;
	});
	const put = (text: string, what: 'value' | 'empty') => text.replace(/\uE000(\d+)\uE000/g, (whole, i) => keys[i]?.[what] ?? whole);
	const fill = (text: string): string =>
		/^\s*[[{]/.test(text) && isJson(put(text, 'empty'))
			? text.replace(/"(?:[^"\\]|\\[^])*"|\uE000\d+\uE000/g, (part) => (part[0] !== '"' ? put(part, 'value') : part.includes('\uE000') ? JSON.stringify(fill(JSON.parse(part))) : part))
			: put(text, 'value');
	return fill(marked);
}

/** The {{keys}} a template uses. */
export const templateKeys = (template: string | undefined): string[] => [...String(template ?? '').matchAll(KEY_RE)].map((m) => m[1]);

/** Texts in a node that may hold {{keys}}. */
export const nodeTexts = (n: FlowNode): string[] => {
	const d = n.data as Record<string, unknown>;
	if (d.type === 'httpPost') return [d.url as string, d.body === 'custom' && !hasNoBody(d.method as string | undefined) ? (d.template as string) : '', hasNoBody(d.method as string | undefined) ? '' : (d.file as string), ...((d.headers as { value: string }[] | undefined) ?? []).map((h) => h.value)];
	if (d.type === 'notify' || d.type === 'log') return [d.message as string];
	if (d.type === 'setHighlightVideo') return [d.path as string, String(d.start ?? ''), String(d.end ?? '')];
	if (d.type === 'timer') return [String(d.seconds ?? ''), d.key as string];
	if (d.type === 'setText') return [d.text as string];
	if (d.type === 'askAi') return [d.question as string];
	if (d.type === 'lookUp') return [d.sql as string];
	if (d.type === 'cancelTimer') return [d.key as string];
	if (d.type === 'calculate') return [d.formula as string];
	if (d.type === 'list') return d.op === 'add' ? ((d.fields as { value: string }[] | undefined) ?? []).map((f) => f.value) : formulasOf(n.data as FlowAction);
	if (d.type === 'obsReplayBufferSettings' || d.type === 'obsStopRecording') return [d.fileName as string];
	if (d.type === 'compare') return [String(d.left ?? ''), String(d.right ?? '')];
	if (d.type === 'saveHighlight') return [String(d.file ?? ''), ...formulasOf(n.data as FlowAction)];
	return [];
};

/** What a lookup finds: the columns of its SQL that have a name. */
const foundBy = (d: Extract<FlowAction, { type: 'lookUp' }>): string[] => columnsOf(d.sql).filter(Boolean);
/** The values a card hands on besides a Calculate or List card's own. */
const handsOn = (d: FlowAction): string[] => (d.type === 'askAi' ? fieldNames(d) : d.type === 'lookUp' ? foundBy(d) : d.type === 'httpPost' ? answerKeys(d) : HANDS_ON[d.type] ?? []);
/** The lists a card fills: a List card's (one, or several with commas), or the one a lookup keeps its rows in. */
export const listsOf = (n: FlowNode): string[] => (n.kind === 'action' && (n.data.type === 'list' || n.data.type === 'lookUp') ? namesIn(n.data.key) : []);
/** The list a "Set media" card plays: its Show is the {{name}} of one, and nothing else. `answered` = the lists that web requests got. */
export const listShown = (flow: Pick<Flow, 'nodes'>, path: string | undefined, answered: string[] = []): string | undefined => {
	const name = /^\s*\{\{\s*([\w.]+)\s*\}\}\s*$/.exec(path ?? '')?.[1];
	return name && (answered.includes(name) || flow.nodes.some((n) => listsOf(n).includes(name) || (n.kind === 'action' && n.data.type === 'httpPost' && name in answerLists(n.data)))) ? name : undefined;
};

/** The values one card makes. */
const madeBy = (n: FlowNode): string[] => [
	...(n.kind === 'trigger' ? tokensOf(n.data) : n.kind === 'action' && n.data.type === 'calculate' ? (n.data.key?.trim() ? [n.data.key.trim()] : []) : n.kind === 'action' ? handsOn(n.data) : []),
	...listsOf(n).flatMap((list) => [list, `${list}.count`]),
];
const makesValues = (n: FlowNode) => n.kind === 'trigger' || madeBy(n).length > 0;
/** The color (1 to 6, in the order of the cards) of every card that values come from: a dot on the card, and on each of its values. */
export const cardColors = (flow: Pick<Flow, 'nodes'>): Record<string, number> => Object.fromEntries(flow.nodes.filter(makesValues).map((n, i) => [n.id, (i % 6) + 1]));
/** The values a card can use, by the card they come from: the nearest first. No card leads to it yet: those of all When cards.
 *  Without `nodeId` every card of the flow that makes some. */
export function valuesByCard(flow: Pick<Flow, 'nodes' | 'edges'>, nodeId?: string): { card: FlowNode; keys: string[] }[] {
	if (nodeId === undefined) return flow.nodes.filter(makesValues).map((card) => ({ card, keys: [...madeBy(card), 'error'] }));
	const before = new Set([nodeId]), failed = new Set<string>();
	for (const id of before) for (const e of flow.edges) if (e.target === id) (before.add(e.source), e.sourceHandle === 'error' && failed.add(e.source));
	const self = flow.nodes.find((n) => n.id === nodeId);
	const cards = [...before].slice(1).flatMap((id) => flow.nodes.filter((n) => n.id === id));
	if (!cards.some((n) => n.kind === 'trigger')) cards.push(...flow.nodes.filter((n) => n.kind === 'trigger'));
	const own = self?.kind !== 'action' ? [] : self.data.type === 'calculate' ? madeBy(self) : self.data.type === 'list' ? listsOf(self).flatMap((list) => listFields(flow, list)).map((f) => `item.${f}`) : [];
	const list = self?.kind === 'action' && self.data.type === 'list';
	const mine = self ? [{ card: self, keys: [...new Set(own)] }] : [];
	return [
		...(list ? mine : []),
		...cards.map((card) => ({ card, keys: [...madeBy(card), ...(failed.has(card.id) ? ['error'] : [])] })),
		...(list ? [] : mine),
	].filter(({ keys }) => keys.length);
}

/**
 * The keys a card can use, from the cards before it (its ancestors): the When cards' keys, the values of
 * Calculate / List cards ({{list}}, {{list.count}}), an Ask AI card's answers, what a lookup finds or a web request answered, {{file}} etc. after OBS: save replay, {{picture}} after a
 * picture card, {{error}} behind an Error output. A Calculate card also sees its own key (its value from the last run).
 */
export function keysBefore(flow: Pick<Flow, 'nodes' | 'edges'>, nodeId: string): string[] {
	const byId = new Map(flow.nodes.map((n) => [n.id, n]));
	const keys = new Set<string>();
	const produced = (n: FlowNode | undefined) => n && madeBy(n).forEach((k) => keys.add(k));
	const self = byId.get(nodeId);
	if (self?.kind === 'action' && self.data.type === 'calculate') produced(self);
	// A List card that sorts / filters / maps: the fields of its list's items ({{item.<field>}}).
	if (self?.kind === 'action' && self.data.type === 'list') listsOf(self).flatMap((list) => listFields(flow, list)).forEach((f) => keys.add(`item.${f}`));
	const seen = new Set([nodeId]);
	const queue = [nodeId];
	while (queue.length) {
		const id = queue.shift()!;
		for (const e of flow.edges) {
			if (e.target !== id) continue;
			if (e.sourceHandle === 'error') keys.add('error');
			if (seen.has(e.source)) continue;
			seen.add(e.source);
			produced(byId.get(e.source));
			queue.push(e.source);
		}
	}
	return [...keys];
}

/** The When cards that lead to a card. One that isn't connected yet: all of the flow's. */
export function triggersBefore(flow: Pick<Flow, 'nodes' | 'edges'>, nodeId: string): FlowTrigger['type'][] {
	const before = new Set([nodeId]);
	// A Set keeps going over what is added to it meanwhile.
	for (const id of before) for (const e of flow.edges) if (e.target === id) before.add(e.source);
	const types = (nodes: FlowNode[]) => [...new Set(nodes.flatMap((n) => (n.kind === 'trigger' ? [n.data.type] : [])))];
	const found = types(flow.nodes.filter((n) => before.has(n.id)));
	return found.length ? found : types(flow.nodes);
}

/** The fields of a list's items: what its Add / Map cards set (and those of lists added into it) or a lookup finds, plus `added`. */
export function listFields(flow: Pick<Flow, 'nodes'>, list: string, seen = new Set<string>()): string[] {
	if (seen.has(list)) return [];
	seen.add(list);
	const fields = new Set(['added']);
	for (const n of flow.nodes) {
		if (n.kind === 'action' && n.data.type === 'httpPost') answerLists(n.data)[list.trim()]?.forEach((f) => fields.add(f));
		if (n.kind !== 'action' || !listsOf(n).includes(list.trim())) continue;
		if (n.data.type === 'lookUp') foundBy(n.data).forEach((f) => fields.add(f));
		if (n.data.type !== 'list') continue;
		if (n.data.op === 'add') (n.data.fields ?? []).forEach((f) => f.name?.trim() && fields.add(f.name.trim()));
		if (n.data.op === 'map' && n.data.field) fields.add(n.data.field.trim());
		if (n.data.op === 'addList' && n.data.from) listFields(flow, n.data.from, seen).forEach((f) => fields.add(f));
	}
	return [...fields];
}

/** Where a key a card can use comes from: the card (kind + type), a detail of it, and what the value means. */
export interface KeyOrigin {
	kind: FlowNode['kind'];
	type: string;
	/** e.g. the formula of a Calculate card. */
	detail?: string;
	/** What the value means, for people: the card's own description when it has one. Unset for When keys (KEY_INFO has them). */
	meaning?: string;
}

/**
 * Where every key the card `nodeId` can use comes from — the nearest card before it that makes it
 * (When cards, Calculate, List, OBS: save replay; item fields: the List cards that set them). Chip tooltips.
 */
export function keyOrigins(flow: Pick<Flow, 'nodes' | 'edges'>, nodeId: string): Record<string, KeyOrigin> {
	const byId = new Map(flow.nodes.map((n) => [n.id, n]));
	const out: Record<string, KeyOrigin> = Object.create(null); // a card can be called "constructor"
	const put = (key: string, origin: KeyOrigin) => (out[key] ??= origin);
	const made = (n: FlowNode | undefined) => {
		if (!n) return;
		if (n.kind === 'trigger') {
			for (const k of tokensOf(n.data)) put(k, { kind: 'trigger', type: n.data.type });
			return;
		}
		if (n.kind !== 'action') return;
		const d = n.data;
		if (d.type === 'calculate' && d.key) {
			put(d.key.trim(), { kind: 'action', type: 'calculate', detail: `${sharedName(d.key.trim())} = ${d.formula || '…'}`, meaning: d.description?.trim() || 'The result of this formula' });
		}
		if (d.type === 'lookUp') for (const k of foundBy(d)) put(k, { kind: 'action', type: 'lookUp', meaning: d.about });
		for (const list of listsOf(n)) {
			put(list, { kind: 'action', type: d.type, detail: `"${list}"`, meaning: (d.type === 'list' && d.description?.trim()) || 'A list this flow keeps' });
			put(`${list}.count`, { kind: 'action', type: d.type, detail: `"${list}"`, meaning: `How many items "${list}" has` });
		}
		if (d.type === 'askAi') for (const f of fieldsOf(d)) if (f.name) put(f.name, { kind: 'action', type: 'askAi', meaning: f.about || 'What the AI answered' });
		if (d.type === 'httpPost') for (const k of answerKeys(d)) put(k, { kind: 'action', type: 'httpPost', meaning: inShort(answerAbout(k, d)) });
		for (const k of HANDS_ON[d.type] ?? []) put(k, { kind: 'action', type: d.type, meaning: inShort(RUN_KEY_INFO[k]) });
	};
	const self = byId.get(nodeId);
	if (self?.kind === 'action' && self.data.type === 'calculate') made(self);
	for (const list of self?.kind === 'action' && self.data.type === 'list' ? listsOf(self) : []) {
		for (const n of flow.nodes) {
			if (n.kind !== 'action' || n.data.type !== 'list' || !listsOf(n).includes(list)) continue;
			if (n.data.op === 'add')
				for (const f of n.data.fields ?? []) if (f.name?.trim()) put(`item.${f.name.trim()}`, { kind: 'action', type: 'list', detail: `"${list}", add`, meaning: `Each item's "${f.name.trim()}"` });
			if (n.data.op === 'map' && n.data.field) put(`item.${n.data.field.trim()}`, { kind: 'action', type: 'list', detail: `"${list}", set a field`, meaning: `Each item's "${n.data.field.trim()}"` });
		}
		put('item.added', { kind: 'action', type: 'list', detail: `"${list}"`, meaning: 'When the item was added, in milliseconds' });
	}
	const seen = new Set([nodeId]);
	const queue = [nodeId];
	while (queue.length) {
		const id = queue.shift()!;
		for (const e of flow.edges) {
			if (e.target !== id) continue;
			if (e.sourceHandle === 'error') put('error', { kind: 'action', type: byId.get(e.source)?.data.type ?? '', detail: 'Error output', meaning: 'Why that card failed' });
			if (seen.has(e.source)) continue;
			seen.add(e.source);
			made(byId.get(e.source));
			queue.push(e.source);
		}
	}
	return out;
}

/** What a flow's web requests save their answers as. */
export const answerNames = (flow: Pick<Flow, 'nodes'>): string[] => flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'httpPost' ? answerKeys(n.data).slice(0, 1) : []));

/** The names a flow's Calculate, List, Ask AI and web request cards make. */
export const ownNames = (flow: Pick<Flow, 'nodes'>): string[] =>
	[...new Set([...flow.nodes.flatMap((n) => (n.kind !== 'action' ? [] : n.data.type === 'askAi' ? fieldNames(n.data) : n.data.type === 'calculate' && n.data.key ? [n.data.key.trim()] : listsOf(n))), ...answerNames(flow)])];

/** What a flow's lookups find. Somebody else named those (count(won) AS games), so people see words. */
export const foundNames = (flow: Pick<Flow, 'nodes'>): string[] => [...new Set(flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'lookUp' ? foundBy(n.data) : [])))];

export const calcKeys = (flow: Pick<Flow, 'nodes'>): string[] =>
	[...new Set(flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'calculate' && n.data.key ? [n.data.key] : listsOf(n).flatMap((list) => [list, `${list}.count`]))))];

/** Whether a {{key}} can be filled in this flow: one of its triggers' keys, or a game-state path. */
export function knownKeyCheck(flow: Pick<Flow, 'nodes'>): (key: string) => boolean {
	const triggers = new Set(flow.nodes.flatMap((n) => (n.kind === 'trigger' ? TRIGGER_TOKENS[n.data.type] ?? [] : [])));
	const isCalled = flow.nodes.some((n) => n.kind === 'trigger' && n.data.type === 'appCall');
	const made = [...calcKeys(flow), ...ownNames(flow), ...foundNames(flow)];
	const lists = [...flow.nodes.flatMap(listsOf), ...answerNames(flow)];
	// {{item.<field>}}: one list item inside List formulas / list functions; a list item by position:
	// {{gameList.1.score}}, {{gameList.last.score}}, {{gameList[-1].score}}. And whatever a site can answer: {{weather.current.temp}}.
	const listItem = (key: string) => lists.some((l) => key.startsWith(`${l}.`) || key.startsWith(`${l}[`));
	return (key) => triggers.has(key) || (isCalled && SENT_KEY.test(key)) || made.includes(key) || FLOW_RUN_KEYS.includes(key) || key.startsWith('item.') || isShared(key) || listItem(key) || isStateKey(key);
}

/** Game-start keys taken from the game state (players in slot order, rules). */
export const gameStartTokens = (state: FlowGameState): FlowTokens => ({
	stage: state.stage?.name ?? null,
	mode: state.mode,
	isTeams: state.isTeams,
	bestOf: state.match.bestOf,
	gameNumber: state.match.gameNumber,
	...Object.fromEntries(
		Object.entries(state.players).flatMap(([n, p]) =>
			(['name', 'character', 'connectCode', 'port', 'team'] as const).map((f) => [`players.${n}.${f}`, p[f]]),
		),
	),
	'rules.stocks': state.rules.stocks,
	'rules.timerMinutes': state.rules.timerMinutes,
	'rules.friendlyFire': state.rules.friendlyFire,
});

/** Example values for every trigger key + the sample game state — Test fills templates with these
 *  where the live state has nothing. */
export const SAMPLE_TOKENS: FlowTokens = {
	scene: 'inGame', buttons: 'L+R', method: 'GAME', score: '1-0', total: 120, newSet: false, error: 'OBS did not accept the command. Is OBS connected?',
	kind: 'punish', character: 'Fox', victim: 2, victimName: 'Kite', victimCharacter: 'Marth', hits: 5, startPercent: 32, endPercent: 118, seconds: 3.2, hitsPerSecond: 1.6,
	didKill: true, gameEnding: false, teamKills: 1, victimIsCpu: false, victimInputsPerSecond: 6.4, openingType: 'neutral-win', moves: 'Nair, Uthrow, Uair, Uair, Uair', lastMove: 'Uair', offstage: false, victimStocksLeft: 1, gameStocksLeft: 3, gameStocksTotal: 8,
	winChanceBefore: 52, winChanceAfter: 71, winChanceSwing: 19, setChanceSwing: 12, startTime: 1791753170000, endTime: 1791753173200, startFrame: 4210, endFrame: 4402,
	...sentValues(SENT_EXAMPLE),
	player: 1, playerName: 'Nova', isCurrentPlayer: true, damage: 14.2, percent: 87.5, stocksLeft: 2,
	p1Name: 'Nova', p2Name: 'Kite', winner: 'Nova', cancelled: false, result: 'Nova beats Kite 2-1', what: 'finished', match: 'Nova beats Kite 2-1', round: 'Winners Final', place: 'Station 1', dq: false, corrected: false, bestOf: 3, ruleset: 'singles', connected: true, path: 'C:/Users/me/Videos/Replay 2026-10-11 21-30-02.mp4', fileName: 'Replay 2026-10-11 21-30-02.mp4',
	rank: 'Platinum 1', rating: 1662.7, ratingChange: 12.3, rankChanged: true, connectCode: 'NOVA#123',
	'before.rank': 'Gold 3', 'before.rating': 1650.4, 'before.wins': 41, 'before.losses': 30, 'before.leaderboardPlacement': null,
	'after.rank': 'Platinum 1', 'after.rating': 1662.7, 'after.wins': 42, 'after.losses': 30, 'after.leaderboardPlacement': null, action: 'strike', event: 'strike', phase: 'striking', rps: 'rock',
	...gameStartTokens(SAMPLE_GAME_STATE),
	...flattenState(SAMPLE_GAME_STATE, 'state'),
};

/** JSON template with lines and indents, or null when it is not JSON. It says the same as before: texts, {{keys}} and numbers are kept as written. */
export function prettifyTemplate(template: string): string | null {
	const kept: string[] = [];
	const keep = (text: string) => `"@@K${kept.push(text) - 1}@@"`;
	// Texts, numbers and bare keys become placeholder strings while parsing. What such a key
	// uses while it is empty has to be JSON too: {{percent ?? 0}}, not {{percent ?? none}}.
	const masked = template.replace(new RegExp(`("(?:[^"\\\\]|\\\\.)*(?:"|\\\\?$))|${KEY_RE.source}|(-?\\d[\\d.eE+-]*)`, 'g'), (_m, str: string | undefined, key: string, other?: string, number?: string) =>
		str ? (isJson(str) ? keep(str) : '@') : number !== undefined ? (isJson(number) ? keep(number) : '@') : other !== undefined && !isJson(other) ? '@' : keep(`{{${keyInside(key, other)}}}`),
	);
	try {
		return JSON.stringify(JSON.parse(masked), null, 2).replace(/"@@K(\d+)@@"/g, (_, i: string) => kept[Number(i)]);
	} catch {
		return null;
	}
}

/**
 * Old flows had a flow-level singles/doubles format; it is now a "Game format is" condition. Inserts
 * that condition right after every trigger (trigger → format → what the trigger pointed at).
 */
/** Renamed {{state.…}} keys (old → new), rewritten in saved flows. */
const RENAMED_KEYS: [RegExp, string][] = [
	[/\{\{\s*state\.set\.over\s*\}\}/g, '{{state.set.isComplete}}'],
	[/\{\{\s*state\.set\.active\s*\}\}/g, '{{state.set.isActive}}'],
	// {{state.strike}} became a structured object (utils/strikeFlowState.ts).
	[/\{\{\s*state\.strike\.p1Name\s*\}\}/g, '{{state.strike.p1.name}}'],
	[/\{\{\s*state\.strike\.p2Name\s*\}\}/g, '{{state.strike.p2.name}}'],
	[/\{\{\s*state\.strike\.gameNum\s*\}\}/g, '{{state.strike.gameNumber}}'],
	[/\{\{\s*state\.strike\.finalStage\.name\s*\}\}/g, '{{state.strike.stage}}'],
	[/\{\{\s*state\.strike\.currentStriker\s*\}\}/g, '{{state.strike.turn.player}}'],
];
const renameKeys = (flow: Flow): Flow => {
	const json = JSON.stringify(flow.nodes);
	const renamed = RENAMED_KEYS.reduce((t, [re, to]) => t.replace(re, to), json);
	return renamed === json ? flow : { ...flow, nodes: JSON.parse(renamed) };
};

/**
 * Old ✓/✕ (or Yes/No) outputs on actions → Continue / Error (idempotent): on an action that can fail
 * ✓ → Continue and ✕ → Error; on any other action both → Continue. Only And cards have Yes / No.
 */
/** The old "Stage striking: whose turn (any change)" trigger → "Stage Striking" (its actions mapped). */
const OLD_STRIKE_ACTIONS: Record<string, string> = { pickCharacter: 'character', rps: 'rps', chooseStrikeOrder: 'order', strike: 'strike', ban: 'ban', pick: 'pick', answerAgreement: 'agreement' };
function migrateStrikeTrigger(flow: Flow): Flow {
	if (!flow.nodes.some((n) => n.kind === 'trigger' && (n.data.type as string) === 'strikeChange')) return flow;
	return {
		...flow,
		nodes: flow.nodes.map((n) => {
			if (n.kind !== 'trigger' || (n.data.type as string) !== 'strikeChange') return n;
			const action = (n.data as { action?: string }).action;
			return { ...n, data: { type: 'strikeAction', event: (action && OLD_STRIKE_ACTIONS[action]) || 'all' } as FlowTrigger };
		}),
	};
}

function migrateOutputs(flow: Flow): Flow {
	const kind = new Map(flow.nodes.map((n) => [n.id, n.kind === 'action' ? n.data.type : null]));
	const edges = flow.edges.flatMap((e): FlowEdge[] => {
		const type = kind.get(e.source);
		if (!type) return [e];
		const { sourceHandle: h, ...rest } = e;
		if (FLOW_ERROR_ACTIONS.includes(type)) return h === 'false' ? [{ ...rest, sourceHandle: 'error' }] : h === 'true' ? [rest] : [e];
		return h === 'true' || h === 'false' ? [rest] : [e];
	});
	const seen = new Set<string>();
	const unique = edges.filter((e) => {
		const k = `${e.source}>${e.target}>${e.sourceHandle ?? ''}`;
		return seen.has(k) ? false : (seen.add(k), true);
	});
	return unique.length === flow.edges.length && unique.every((e, i) => e === flow.edges[i]) ? flow : { ...flow, edges: unique };
}

/** Before "Repeats" could do seconds it had `minutes`. */
function migrateRepeats(flow: Flow): Flow {
	const minutesOf = (n: FlowNode) => (n.kind === 'trigger' && n.data.type === 'every' && n.data.seconds === undefined ? (n.data as { minutes?: number }).minutes : undefined);
	if (!flow.nodes.some((n) => minutesOf(n) !== undefined)) return flow;
	return { ...flow, nodes: flow.nodes.map((n) => (minutesOf(n) === undefined ? n : ({ ...n, data: { type: 'every', seconds: Math.round(minutesOf(n)! * 60) } } as FlowNode))) };
}

export function migrateFlow(input: Flow): Flow {
	const flow = migrateRepeats(migrateStrikeTrigger(migrateOutputs(renameKeys(input))));
	if (!flow.format || flow.format === 'any') return flow.format ? { ...flow, format: undefined } : flow;
	const format = flow.format;
	const nodes: FlowNode[] = [...flow.nodes];
	let edges: FlowEdge[] = [...flow.edges];
	for (const t of flow.nodes.filter((n) => n.kind === 'trigger')) {
		const id = `format-${t.id}`;
		nodes.push({ id, kind: 'condition', position: { x: t.position.x, y: t.position.y + 130 }, data: { type: 'gameFormat', format } });
		edges = edges.map((e) => (e.source === t.id ? { ...e, source: id } : e));
		edges.push({ id: `e-${t.id}-${id}`, source: t.id, target: id });
	}
	return { ...flow, format: undefined, nodes, edges };
}

/** The web requests a flow sends, as secrets see them (utils/secrets.ts). */
export const webRequests = (flow: Pick<Flow, 'nodes'>): WebRequest[] =>
	flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'httpPost' ? [{ ...n.data, template: n.data.body === 'custom' && !hasNoBody(n.data.method) ? n.data.template : undefined }] : []));

/** The same as they are stored, for `ownSites`. */
export const storedRequests = (flow: Pick<Flow, 'nodes'>): WebRequest[] => flow.nodes.flatMap((n) => (n.kind === 'action' && n.data.type === 'httpPost' ? asStored(n.data) : []));

/** Everything that sends web requests, for the Secrets page and the AI: who uses which secret. */
export const webSenders = (flows: Flow[], webhooks: WebhookProfile[]) => [
	...flows.map((f) => ({ name: f.name, path: `/obs/flows/${f.id}`, requests: webRequests(f) })),
	...webhooks.map((w) => ({ name: w.name, path: '/obs/webhook', requests: [webhookRequest(w)] })),
];

const eachRequest = (flow: Flow, change: <T extends WebRequest>(request: T) => T): Flow => ({
	...flow,
	nodes: flow.nodes.map((n) => (n.kind === 'action' && n.data.type === 'httpPost' ? { ...n, data: change(n.data) } : n)),
});

/** The flow with its passwords, tokens and private parts of addresses as {{secret.name}}. */
export const hideFlow = (flow: Flow, putAway: PutAway, secrets?: SecretInfo[], all = false): Flow => eachRequest(flow, (request) => hideSecrets(request, putAway, secrets, all));

/** A flow made safe to share: secrets go along as names only, also those that are still typed out. */
export function flowForSharing(flow: Flow): Flow {
	flow = withoutFolders(flow);
	// A real call says what somebody sent, and what a site calls its values can be somebody's name ("users.nova").
	flow = { ...flow, nodes: flow.nodes.map((n) => (n.kind === 'action' && n.data.type === 'httpPost' && n.data.answer ? { ...n, data: { ...n.data, answer: undefined } } : n.kind === 'trigger' && n.data.type === 'appCall' && n.data.calledAt ? { ...n, data: { ...n.data, example: withoutSent(n.data.example ?? ''), calledAt: undefined } } : n)) };
	const names = new Map<string, string>();
	const named: PutAway = (value, [site]) => {
		if (!names.has(value)) names.set(value, nameFor(site, [...secretsIn(webRequests(flow)), ...names.values()]));
		return names.get(value)!;
	};
	return { ...eachRequest(hideFlow(flow, named), withoutValues), updatedAt: undefined };
}

/** Another computer has other folders, and a path can say who somebody is. */
const withoutFolders = (flow: Flow): Flow => ({
	...flow,
	nodes: flow.nodes.map((n) =>
		n.kind === 'action' && 'folder' in n.data
			? { ...n, data: { ...n.data, folder: undefined } }
			: n.kind === 'action' && n.data.type === 'httpPost' && n.data.file && !templateKeys(n.data.file).length
				? { ...n, data: { ...n.data, file: undefined } }
				: n,
	),
});

/** An imported/copied flow: fresh id when it would clash, and disabled until the user turns it on
 *  (it may POST your game data somewhere — check it first). It never gets a secret that is already here:
 *  its own get names that aren't in `takenSecrets`. */
export function flowForImport(flow: Flow, existingIds: string[], newId: () => string, takenSecrets: string[] = []): Flow {
	return { ...migrateFlow({ ...withoutFolders(flow), nodes: withFreeNames(withoutFolders(flow).nodes, takenSecrets) }), id: existingIds.includes(flow.id) ? newId() : flow.id, enabled: false, updatedAt: undefined };
}

/**
 * Whose files a "Set media" card shows. What was written away from this computer (`away`: the AI on a phone, a shared flow) shows
 * only what Froggi and OBS made; a path that stood there before stays, and one that is typed here later is as good as ever.
 */
export function ownFilesOnly(flow: Flow, before: Flow | undefined, away: boolean): Flow {
	const old = (before?.nodes ?? []).flatMap((n) => (n.kind === 'action' && n.data.type === 'setHighlightVideo' ? [n.data] : []));
	return {
		...flow,
		nodes: flow.nodes.map((n) => {
			if (n.kind !== 'action' || n.data.type !== 'setHighlightVideo') return n;
			const { onlyOwn: _, ...data } = n.data, same = old.filter((card) => card.path === data.path), theirs = same.some((card) => !card.onlyOwn);
			// A value can be anything: whoever writes the flow decides what is in it.
			const marked = away ? !theirs || templateKeys(data.path ?? '').length > 0 : same.length > 0 && !theirs;
			return { ...n, data: marked ? { ...data, onlyOwn: true } : data };
		}),
	};
}
