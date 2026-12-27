// Relative imports: the MCP server uses `describe` too.
import { LiveStatsScene } from '../../models/enum';
import { REPLAY_FORMATS, type FlowAction, type FlowCondition, type FlowNode, type FlowTrigger } from '../../models/types/flow';
import { WebhookEvent } from '../../models/types/webhook';
import { SENT_EXAMPLE } from '../../utils/appCall';
import { ASKS_AN_HOUR } from '../../utils/askAi';
import { hasNoBody } from '../../utils/flowEngine';
import { namesIn } from '../../utils/flowList';
import { textKey } from '../../utils/highlightReel';
import { versus } from '../../utils/lookUp';
import { SCENE_NAMES as SCENE_LABEL } from '../../utils/flowProblems';
import { isShared, sharedName } from '../../utils/sharedValues';
import type { KeyNames } from './keyText';

/** Labels + defaults for the flow editor (the AI assistant gets the same schema from the MCP tools). */
export const TRIGGERS: { type: FlowTrigger['type']; group: string; label: string; when: string; make: () => FlowTrigger }[] = [
	{ type: 'sceneChange', group: 'Froggi', label: 'Scene changes', when: 'the scene changes', make: () => ({ type: 'sceneChange', scene: LiveStatsScene.InGame }) },
	{ type: 'controllerCombo', group: 'Controller', label: 'Buttons held on a controller', when: 'buttons are held', make: () => ({ type: 'controllerCombo', buttons: { isLPressed: true, isRPressed: true } }) },
	{ type: 'gameStart', group: 'Game', label: 'Game starts', when: 'a game starts', make: () => ({ type: 'gameStart' }) },
	{ type: 'gameEnd', group: 'Game', label: 'Game ends', when: 'a game ends', make: () => ({ type: 'gameEnd' }) },
	{ type: 'damageTaken', group: 'Game', label: 'A player takes damage', when: 'a player takes damage', make: () => ({ type: 'damageTaken', player: 'any', minDamage: 0 }) },
	{ type: 'stockLost', group: 'Game', label: 'A player loses a stock', when: 'a player loses a stock', make: () => ({ type: 'stockLost', player: 'any' }) },
	{ type: 'sequence', group: 'Game', label: 'A punish or combo ends', when: 'a punish or combo ends', make: () => ({ type: 'sequence', kind: 'punish', player: 'any' }) },
	{ type: 'rankChange', group: 'Game', label: 'Rank changes', when: 'a rank changes', make: () => ({ type: 'rankChange' }) },
	{ type: 'setStart', group: 'Froggi', label: 'A set starts', when: 'a set starts', make: () => ({ type: 'setStart' }) },
	{ type: 'setEnd', group: 'Froggi', label: 'A set is over', when: 'a set is over', make: () => ({ type: 'setEnd' }) },
	{ type: 'resultConfirmed', group: 'Froggi', label: 'start.gg has the result', when: 'start.gg has the result', make: () => ({ type: 'resultConfirmed' }) },
	{ type: 'obsReplaySaved', group: 'OBS', label: 'OBS saved a replay', when: 'OBS saved a replay', make: () => ({ type: 'obsReplaySaved' }) },
	{ type: 'strikeAction', group: 'Froggi', label: 'Stage striking', when: 'something happens in stage striking', make: () => ({ type: 'strikeAction', event: 'any' }) },
	{ type: 'dolphinConnection', group: 'Froggi', label: 'Dolphin connects or disconnects', when: 'Dolphin connects or disconnects', make: () => ({ type: 'dolphinConnection', connected: true }) },
	{ type: 'appCall', group: 'Other apps', label: 'Another app calls', when: 'another app calls', make: () => ({ type: 'appCall', example: SENT_EXAMPLE }) },
	{ type: 'every', group: 'Time', label: 'Every … minutes', when: 'the minutes are over', make: () => ({ type: 'every', minutes: 2 }) },
];

export const CONDITIONS: { type: FlowCondition['type']; group: string; label: string; make: () => FlowCondition }[] = [
	{ type: 'gameFormat', group: 'Game state', label: 'Game format is', make: () => ({ type: 'gameFormat', format: 'singles' }) },
	{ type: 'gameMode', group: 'Game state', label: 'Game mode is', make: () => ({ type: 'gameMode', modes: ['local'] }) },
	{ type: 'scene', group: 'Froggi', label: 'Scene is', make: () => ({ type: 'scene', scene: LiveStatsScene.InGame }) },
	{ type: 'playerStocks', group: 'Game state', label: 'Player stocks', make: () => ({ type: 'playerStocks', player: 'current', compare: '<=', value: 1 }) },
	{ type: 'playerPercent', group: 'Game state', label: 'Player percent', make: () => ({ type: 'playerPercent', player: 'current', compare: '>=', value: 100 }) },
	{ type: 'strikePhase', group: 'Froggi', label: 'Stage striking phase is', make: () => ({ type: 'strikePhase', phase: 'stageBan' }) },
	{ type: 'obsScene', group: 'OBS', label: 'OBS scene is', make: () => ({ type: 'obsScene', sceneName: '' }) },
	{ type: 'obsReplayBuffer', group: 'OBS', label: 'OBS replay buffer is', make: () => ({ type: 'obsReplayBuffer', active: true }) },
	{ type: 'compare', group: 'Compare', label: 'Compare values', make: () => ({ type: 'compare', left: '{{state.players.1.percent}}', op: '>=', right: '100' }) },
];

export const ACTIONS: { type: FlowAction['type']; group: string; label: string; make: () => FlowAction }[] = [
	{ type: 'httpPost', group: 'Send', label: 'Send a web request', make: () => ({ type: 'httpPost', method: 'POST', url: 'https://', body: 'trigger' }) },

	{ type: 'askAi', group: 'AI', label: 'Ask AI', make: () => ({ type: 'askAi', question: '', fields: [{ name: 'answer', kind: 'text' }], perHour: ASKS_AN_HOUR }) },
	{ type: 'obsScene', group: 'OBS', label: 'OBS: switch scene', make: () => ({ type: 'obsScene', sceneName: '' }) },
	{ type: 'obsToggleSource', group: 'OBS', label: 'OBS: show or hide a source', make: () => ({ type: 'obsToggleSource', sourceName: '' }) },
	{ type: 'obsVolume', group: 'OBS', label: 'OBS: set volume', make: () => ({ type: 'obsVolume', inputName: '', volume: 1 }) },
	{ type: 'obsSaveReplay', group: 'OBS', label: 'OBS: save replay', make: () => ({ type: 'obsSaveReplay' }) },
	{ type: 'obsStartRecording', group: 'OBS', label: 'OBS: start recording', make: () => ({ type: 'obsStartRecording' }) },
	{ type: 'obsStopRecording', group: 'OBS', label: 'OBS: stop recording', make: () => ({ type: 'obsStopRecording', fileName: '' }) },
	{ type: 'obsPicture', group: 'OBS', label: 'OBS: take a picture', make: () => ({ type: 'obsPicture', source: '' }) },
	{ type: 'obsReplayBufferSettings', group: 'OBS', label: 'OBS: replay buffer settings', make: () => ({ type: 'obsReplayBufferSettings', seconds: 30, format: 'hybrid_mp4' }) },
	{ type: 'calculate', group: 'Math', label: 'Calculate', make: () => ({ type: 'calculate', key: 'total', formula: '{{damage}} * 2' }) },
	{ type: 'list', group: 'Math', label: 'List', make: () => ({ type: 'list', key: 'gameList', op: 'add', fields: [{ name: 'score', value: '{{total}}' }] }) },
	{ type: 'clearValues', group: 'Math', label: 'Clear values', make: () => ({ type: 'clearValues', keys: '' }) },
	{ type: 'setHighlightVideo', group: 'Media', label: 'Set media', make: () => ({ type: 'setHighlightVideo', key: 'game', path: '{{file}}', start: '', end: '' }) },
	{ type: 'setText', group: 'Media', label: 'Set text', make: () => ({ type: 'setText', key: 'title', text: '{{state.players.1.name}} vs {{state.players.2.name}}' }) },
	{ type: 'setVideoVolume', group: 'Media', label: 'Set media volume', make: () => ({ type: 'setVideoVolume', key: 'game', volume: 50 }) },
	{ type: 'saveHighlight', group: 'Highlights', label: 'Save highlight', make: () => ({ type: 'saveHighlight', score: '{{damage}}', from: '{{startFrame}} - 150', to: '{{endFrame}} + 60', file: '' }) },
	{ type: 'cleanUpClips', group: 'Highlights', label: 'Clean up clips', make: () => ({ type: 'cleanUpClips', days: 1 }) },
	{ type: 'setScene', group: 'Froggi', label: 'Set Froggi scene', make: () => ({ type: 'setScene', scene: LiveStatsScene.InGame }) },
	{ type: 'overlayPicture', group: 'Froggi', label: 'Take a picture of an overlay', make: () => ({ type: 'overlayPicture', overlay: '' }) },
	{ type: 'lookUp', group: 'Froggi', label: 'Look up in my games', make: () => ({ type: 'lookUp', ...versus('Falco') }) },
	{ type: 'timer', group: 'Timer', label: 'Timer', make: () => ({ type: 'timer', key: 'timer', seconds: 10 }) },
	{ type: 'cancelTimer', group: 'Timer', label: 'Cancel timer', make: () => ({ type: 'cancelTimer', key: 'timer' }) },
	{ type: 'notify', group: 'Debug', label: 'Show a message in Froggi', make: () => ({ type: 'notify', message: 'Score {{state.score.1}}-{{state.score.2}}' }) },
	{ type: 'log', group: 'Debug', label: 'Write to the log', make: () => ({ type: 'log', message: 'Score {{state.score.1}}-{{state.score.2}}' }) },
];

export const COMPARE_OPS: { value: string; label: string }[] = [
	{ value: '==', label: 'is' }, { value: '!=', label: 'is not' }, { value: '>', label: 'is more than' }, { value: '>=', label: 'is at least' },
	{ value: '<', label: 'is less than' }, { value: '<=', label: 'is at most' }, { value: 'contains', label: 'contains' },
];
export const NUMBER_OPS = [{ value: '<=', label: 'At most' }, { value: '>=', label: 'At least' }, { value: '==', label: 'Exactly' }];
export const SCENES = Object.values(LiveStatsScene);
export { SCENE_LABEL };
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
		case 'sceneChange': return d.scene ? `Scene changes to ${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene}` : 'Any scene change';
		case 'controllerCombo': return `Hold ${BUTTONS.filter((b) => (d.buttons as Record<string, boolean>)?.[b.key]).map((b) => b.label).join(' + ') || '…'}`;
		case 'gameStart': return 'Game starts';
		case 'gameEnd': return 'Game ends';
		case 'damageTaken': return `${does(d.player as string, 'take', 'takes')} ${d.minDamage ? `≥ ${d.minDamage}% ` : ''}damage`;
		case 'stockLost': return `${does(d.player as string, 'lose', 'loses')} a stock`;
		case 'rankChange': return 'Rank changes';
		case 'setStart': return 'A set starts';
		case 'setEnd': return 'A set is over';
		case 'resultConfirmed': return 'start.gg has the result';
		case 'obsReplaySaved': return 'OBS saved a replay';
		case 'appCall': return 'Another app calls';
		case 'every': return d.minutes === 1 ? 'Every minute' : `Every ${d.minutes ?? '…'} minutes`;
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
		case 'scene': return `Scene is ${SCENE_LABEL[d.scene as LiveStatsScene] ?? d.scene}`;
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

/** Options grouped for <optgroup>s, in the order the groups first appear. */
export function grouped<T extends { group: string }>(items: T[]): { group: string; items: T[] }[] {
	const out: { group: string; items: T[] }[] = [];
	for (const item of items) {
		const g = out.find((x) => x.group === item.group);
		if (g) g.items.push(item);
		else out.push({ group: item.group, items: [item] });
	}
	return out;
}
