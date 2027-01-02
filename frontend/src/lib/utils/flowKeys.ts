import type { FlowTrigger } from '../models/types/flow';
import { SENT_KEY } from './appCall';
import { choicesOf, fieldNames, fieldsOf } from './askAi';
import { keyLabel, words } from './flowLabels';
import { namesIn } from './flowList';
import { columnsOf } from './lookUp';
import { answerKeys, answerLists } from './flowAnswer';
import { isShared } from './sharedValues';

/**
 * What every {{key}} means. The first sentence is for people: the editor shows only that one, so it is short and has no
 * code in it. What follows is for the AI assistant: the exact values and the fine print.
 * test/unit/flowKeys.test.ts fails when a trigger key has no meaning. Per trigger, because the same key can be somebody
 * else (`playerName` is the attacker's when a punish ends). Their names: utils/flowLabels.ts.
 */
const NAME = 'Display name, else connect code, else "Player N".';
const PORT_NAME = 'Display name, else connect code, else "Port N".';
const CURRENT = 'The player on this computer. true / false: the current player in Settings.';

export const KEY_INFO: Record<FlowTrigger['type'], Record<string, string>> = {
	sceneChange: { scene: 'waitingForDolphin, menu, inGame, postGame, postSet, rankChange or strikePhase. The scene Froggi changed to.' },
	controllerCombo: { buttons: 'What was held together, from A to Z. E.g. "A+L+R".' },
	gameStart: {
		stage: 'Where this game is played. The stage name, e.g. "Battlefield".',
		mode: 'local, direct, teams, unranked or ranked. Slippi\'s mode; local = offline.',
		isTeams: 'A game with teams. true / false.',
		bestOf: 'The set\'s length. 3 or 5; 1, 3 or 5 in a match of Bingo or Iron Man.',
		gameNumber: 'Its number in the set. 1, 2, 3…; the round in a match of Bingo or Iron Man.',
		newSet: 'The first game of another set. true when this game is of another set (or match of Bingo or Iron Man) than the game before it.',
		...Object.fromEntries(
			[1, 2, 3, 4].flatMap((n) => [
				[`players.${n}.name`, `Who plays as Player ${n}. ${PORT_NAME}`],
				[`players.${n}.character`, `Player ${n}'s character name. E.g. "Fox".`],
				[`players.${n}.connectCode`, `Player ${n}'s code on Slippi. Online only, e.g. "NOVA#123".`],
				[`players.${n}.port`, `Player ${n}'s controller port. 1 to 4.`],
				[`players.${n}.team`, `Player ${n}'s team in doubles. Red, Blue or Green.`],
			]),
		),
		'rules.stocks': 'Stocks each player starts with.',
		'rules.timerMinutes': 'How long the game timer is.',
		'rules.friendlyFire': 'Friendly fire is on. true / false.',
	},
	gameEnd: {
		stage: 'Where the game was played. The stage name, e.g. "Battlefield".',
		method: 'game (by stocks), time, no_contest (somebody quit) or resolved (doubles). "unresolved" when Slippi can\'t tell.',
		score: 'Games won after this game. E.g. "1-0"; rounds won, yours first, in a match of Bingo or Iron Man. Empty after a sudden death, which counts for nobody.',
	},
	damageTaken: {
		playerName: `Who took the damage. ${NAME}`,
		percent: 'Their percent after the hit.',
		damage: 'Percent taken in this hit. E.g. 14.2.',
		player: 'Player 1 to 4. Who took it (doubles: 1 + 3 = team 1, 2 + 4 = team 2).',
		isCurrentPlayer: CURRENT,
	},
	stockLost: {
		playerName: `Who lost the stock. ${NAME}`,
		stocksLeft: 'Stocks they have left.',
		player: 'Player 1 to 4. Who lost it (doubles: 1 + 3 = team 1, 2 + 4 = team 2).',
		isCurrentPlayer: CURRENT,
	},
	sequence: {
		playerName: `Who did it. The attacker: ${PORT_NAME}`,
		character: 'The attacker\'s character name. E.g. "Fox".',
		victimName: `Who was hit. The opponent: ${PORT_NAME}`,
		victimCharacter: 'The opponent\'s character name. E.g. "Marth".',
		damage: 'Percent dealt from start to end.',
		didKill: 'It took a stock. true / false.',
		hits: 'How many moves hit.',
		moves: 'All moves in order. E.g. "Nair, Uthrow, Uair".',
		lastMove: 'The move that hit last. E.g. "Uair".',
		startPercent: 'The opponent\'s percent when it started.',
		endPercent: 'The opponent\'s percent at the end. Their percent at death if it killed.',
		seconds: 'From the first hit to the end. The end = the kill or the last hit.',
		hitsPerSecond: 'How fast it was.',
		gameEnding: 'It took the last stock. true = it won the game.',
		teamKills: 'KOs by the attacker\'s team in the last 5 seconds. This one included: 2+ = a doubles multi-kill.',
		offstage: 'The last hit was off stage. true / false; an edgeguard.',
		victimStocksLeft: 'The opponent\'s stocks after it.',
		isCurrentPlayer: 'The attacker is the player on this computer. true / false.',
		player: 'Player 1 to 4. The attacker\'s slot (doubles: 1 + 3 = team 1, 2 + 4 = team 2).',
		victim: 'Player 1 to 4. The opponent\'s slot.',
		kind: 'A punish lasts until the opponent escapes, a combo while they are in hitstun. "punish" or "combo".',
		openingType: 'neutral-win, counter-attack or trade, empty for a combo. How the attacker got in.',
		winChanceBefore: 'The attacker\'s chance to win the game before it, in percent. Doubles: their side\'s.',
		winChanceAfter: 'The attacker\'s chance to win the game after it, in percent. Doubles: their side\'s.',
		winChanceSwing: 'How much that chance changed. winChanceAfter - winChanceBefore, percent points.',
		setChanceSwing: 'How much the attacker\'s chance to win the set changed. Percent points; doubles: their side\'s.',
		victimIsCpu: 'The opponent is a CPU. true / false.',
		victimInputsPerSecond: 'How active the opponent was on the controller. Inputs per second (button presses, stick / C-stick moves, trigger presses) over the sequence and the 3 s before it. 0 = not touching the controller; people playing usually do 4+.',
		gameStocksLeft: 'Every player\'s stocks after it, added up. With gameStocksTotal: how deep into the game it is.',
		gameStocksTotal: 'Every player\'s stocks at the start, added up. 2 players × 4 = 8.',
		startTime: 'When it started, in milliseconds. Wall clock (where the moment is in a replay-buffer file).',
		endTime: 'When it ended, in milliseconds. Wall clock.',
		startFrame: 'The game frame of the first hit. 60 per second; saved with highlights.',
		endFrame: 'The game frame of the end.',
	},
	comboHits: {
		playerName: `Who does it. The attacker: ${PORT_NAME}`,
		hits: 'How many moves hit so far. The number on the card.',
		damage: 'Percent dealt so far.',
		percent: 'The opponent\'s percent now.',
		character: 'The attacker\'s character name. E.g. "Fox".',
		victimName: `Who is hit. The opponent: ${PORT_NAME}`,
		victimCharacter: 'The opponent\'s character name. E.g. "Marth".',
		moves: 'All moves in order. E.g. "Nair, Uthrow, Uair".',
		lastMove: 'The move that hit last. E.g. "Uair".',
		isCurrentPlayer: 'The attacker is the player on this computer. true / false.',
		player: 'Player 1 to 4. The attacker\'s slot (doubles: 1 + 3 = team 1, 2 + 4 = team 2).',
		victim: 'Player 1 to 4. The opponent\'s slot.',
	},
	rankChange: {
		playerName: `Whose rank changed. ${PORT_NAME}`,
		rank: 'Their rank now. E.g. "Platinum 1".',
		rating: 'Their rating now.',
		ratingChange: 'Rating won or lost. Gained = +, lost = -.',
		rankChanged: 'The rank changed, not only the rating. true / false.',
		connectCode: 'Their code on Slippi.',
		...Object.fromEntries(
			['before', 'after'].flatMap((side) => [
				[`${side}.rank`, `The rank ${side} the game.`],
				[`${side}.rating`, `The rating ${side} the game.`],
				[`${side}.wins`, `Ranked sets won ${side} the game.`],
				[`${side}.losses`, `Ranked sets lost ${side} the game.`],
				[`${side}.leaderboardPlacement`, `The place on the leaderboard ${side} the game. Empty if none.`],
			]),
		),
	},
	setStart: {
		p1Name: 'As typed on the Dashboard. Player (team) 1\'s name; yours in a match of Bingo or Iron Man.',
		p2Name: 'As typed on the Dashboard. Player (team) 2\'s name; your friend\'s in a match of Bingo or Iron Man.',
		bestOf: 'The set\'s length. 3 or 5; 1, 3 or 5 in a match of Bingo or Iron Man.',
		ruleset: 'What is played. singles or doubles.',
		newSet: 'Not the same two starting over. true / false: false when the set before had the same two names and round, nobody had won it, and it had a link for players elsewhere.',
	},
	setEnd: {
		winner: 'Who won the set. Their name; empty when it was cancelled.',
		score: 'Games won by Player 1 and Player 2. E.g. 2-1; rounds won in a match of Bingo or Iron Man.',
		p1Name: 'As typed on the Dashboard. Player (team) 1\'s name; yours in a match of Bingo or Iron Man.',
		p2Name: 'As typed on the Dashboard. Player (team) 2\'s name; your friend\'s in a match of Bingo or Iron Man.',
		cancelled: 'Yes when the host closed it before it was decided. true / false.',
	},
	resultConfirmed: {
		result: 'Who beat whom, as a text. E.g. Nova beats Kite 2-1, or: Kite is disqualified, Nova wins.',
		winner: 'Who won the set. Their name on the Dashboard.',
		score: 'Games won by Player 1 and Player 2. E.g. 2-1; empty after a DQ, or when start.gg only knows who won.',
		p1Name: 'As typed on the Dashboard. Player (team) 1\'s name.',
		p2Name: 'As typed on the Dashboard. Player (team) 2\'s name.',
		round: 'The round of this match. E.g. Winners Final.',
		dq: 'Yes when the other one was disqualified. true / false.',
		corrected: 'Yes when it replaces an earlier result. true / false.',
	},
	startggMatch: {
		what: 'called, started, score, finished or corrected.',
		match: 'The match as a text. E.g. Nova vs Kite, Nova 1-0 Kite, or: Nova beats Kite 2-1.',
		p1Name: 'Player (team) 1\'s name. As on the Dashboard; of another match the first one on start.gg.',
		p2Name: 'Player (team) 2\'s name.',
		score: 'Games won by Player 1 and Player 2. E.g. 1-0; empty after a DQ, or when start.gg has none.',
		round: 'E.g. Winners Final.',
		place: 'Where it is played. E.g. Station 1; empty when start.gg has none.',
		winner: 'Who won it. Their name; empty until it is finished.',
		dq: 'Yes when the other one was disqualified. true / false.',
		corrected: 'Yes when it replaces an earlier result. true / false.',
	},
	dolphinConnection: { connected: 'Yes when it connected, no when it disconnected. true / false.' },
	strikeAction: {
		playerName: 'Who did it, or whose turn it is after another change. Their name; empty when it is nobody\'s turn.',
		stage: 'The stage struck, banned or picked. Its name, else empty.',
		character: 'The character picked. Its name, else empty.',
		rps: 'rock, paper or scissors, else empty. The hand they chose.',
		event: 'rps, order, strike, ban, pick, character, agreement or change. change = anything else: a game reported, a set starting…',
		phase: 'charSelect, rps, rpsResult, striking, stageBan, stagePick, charLock, charPick, playing or setComplete. Where the set is now.',
		player: 'p1 or p2: who acted, or whose turn it is after another change. The same names as {{state.strike…}}.',
	},
	obsReplaySaved: {
		fileName: 'The name of the saved file.',
		path: 'Where the file is on this computer. Its full path.',
	},
	obsSceneChange: { scene: 'The scene viewers see now. Its name in OBS.' },
	obsStream: {},
	obsRecord: {
		fileName: 'The name of the recording. Empty when it only starts.',
		path: 'Where the recording is on this computer. Its full path; empty when it only starts.',
	},
	appCall: {
		body: 'All of it, as text. One field of the JSON or form it sent is {{body.user}}, {{body.song.title}}, {{body.list.1.name}}; from the address (?song=…) it is {{query.song}}. In a name everything but letters, digits and _ becomes _.',
	},
	every: {},
};

/** Keys every flow can have besides trigger keys. */
export const RUN_KEY_INFO: Record<string, string> = {
	error: 'Why the card before failed. Only behind an Error output.',
	file: 'The video OBS saved, for a list or Set media. The id of the file: store this in a list, never the path.',
	path: 'Where the file is on this computer. Its full path.',
	fileSeconds: 'How long the saved file is. In seconds: the buffer length, shorter early in a game.',
	savedAt: 'When the saved file ends, in milliseconds. Wall clock: the moment Froggi asked OBS to save.',
	picture: 'The saved picture, for a list or Set media. The id of its file: store this in a list, never the path.',
	recording: 'The video OBS just finished. Its file id: "Set media" and "File" on a web request take it; empty when OBS wasn\'t recording.',
	recordingPath: 'Where the recording is on this computer. Its full path.',
	picturePath: 'Where the picture is on this computer. Its full path.',
};

/** The part of a meaning people see: its first sentence, without the full stop. */
export const inShort = (meaning: string | null | undefined): string => (meaning?.match(/^.*?\.(?=\s|$)/)?.[0] ?? meaning ?? '').replace(/\.$/, '');

/** What a key means where it is used: from the flow's triggers, a run key, a list item field, a list count. */
export function keyInfo(key: string, triggerTypes: FlowTrigger['type'][]): string | null {
	if (key in {}) return null; // "constructor": a name every object has
	const meanings = [...new Set(triggerTypes.flatMap((t) => KEY_INFO[t]?.[key] ?? []))];
	if (meanings.length) return meanings.length > 1 ? null : meanings[0]; // the When cards disagree on whose it is
	if (RUN_KEY_INFO[key]) return RUN_KEY_INFO[key];
	// Player 2's are the same as Player 1's.
	const strike = STRIKE_STATE_INFO[key.replace(/\.history\.\d+\./, '.history.<n>.').replace(/\.stages\.\w+\./, '.stages.<stage>.').replace(/^state\.strike\.p2\.(?!name)/, 'state.strike.p1.')];
	if (strike) return strike;
	if (SENT_KEY.test(key)) return key.startsWith('query') ? 'From the address the app called.' : 'A field in what the other app sent.';
	if (key.startsWith('item.')) return `Field "${key.slice(5)}" of one list item.`;
	if (key.endsWith('.count') && !key.startsWith('state.')) return `How many items list "${key.slice(0, -6)}" has.`;
	return null;
}

/** All keys as text, per trigger, for the AI assistant: key "the name people see" = what it means. An older card's only when asked for. */
export const keyInfoText = () =>
	(Object.entries(KEY_INFO) as [FlowTrigger['type'], Record<string, string>][])
		.filter(([t]) => t !== 'resultConfirmed')
		.map(([t, keys]) => `${t}: ${Object.entries(keys).filter(([k]) => !/^(players\.[234]|before|after)\./.test(k)).map(([k, v]) => `${k} "${keyLabel(k, [t])}" = ${v}`).join(' | ')}`)
		.join('\n');

/** One plain sentence per When card: what makes it fire. */
export const FIRES_WHEN: Record<FlowTrigger['type'], string> = {
	sceneChange: "Froggi's scene changes (or only when it changes to the scene you pick).",
	controllerCombo: 'The buttons are held together for half a second (Windows: Froggi reads controllers from Dolphin).',
	gameStart: 'A game starts.',
	gameEnd: 'A game ends.',
	damageTaken: 'A player takes damage (at least the amount you set). In doubles, Player 1 means team 1.',
	stockLost: 'A player loses a stock (self-destructs included). In doubles, Player 1 means team 1.',
	sequence: 'A punish or combo ends, live, during the game.',
	comboHits: 'A combo that is still going has this many hits. Once per combo.',
	rankChange: 'A ranked player\'s new rank arrives after a ranked game.',
	setStart: 'A set is started on the Dashboard, or a match of Bingo or Iron Man against a friend.',
	setEnd: 'A set from the Dashboard, or a match of Bingo or Iron Man, is won, ended by the host or cancelled.',
	resultConfirmed: 'start.gg has the result of your match: Froggi sent it, or somebody entered it there.',
	startggMatch: 'A match is called, started, finished or corrected on start.gg, or its score changes.',
	dolphinConnection: 'Dolphin connects or disconnects.',
	strikeAction: 'Something happens in stage striking: a player\'s choice, or any change (game reported, set start…).',
	obsReplaySaved: 'OBS has saved its replay buffer: a flow, a hotkey or a button in OBS asked for it.',
	obsSceneChange: 'OBS shows another scene, whoever switched it.',
	obsStream: 'OBS goes live, or stops streaming.',
	obsRecord: 'OBS starts or finishes a recording.',
	appCall: 'Another app opens or sends something to the address of this card.',
	every: 'Once when the flow goes on or Froggi starts, then again and again, as often as you choose.',
};

/** One value a card hands on: the key, the name people see, its kind, what it means, an example. */
export interface SchemaRow {
	key: string;
	label: string;
	type: string;
	meaning: string;
	example: unknown;
}

const typeOf = (v: unknown) => (typeof v === 'number' ? 'number' : typeof v === 'boolean' ? 'true / false' : v === null || v === undefined ? 'value or empty' : 'text');

/** A When card's output: every key it hands on, with type, meaning and example (examples from `samples`). */
/** Examples that differ per trigger (the shared sample has one value per key name). */
const TRIGGER_SAMPLES: Partial<Record<FlowTrigger['type'], Record<string, unknown>>> = { comboHits: { hits: 3, damage: 34, percent: 62, moves: 'Uthrow, Uair, Uair' }, obsSceneChange: { scene: 'Gameplay' }, obsRecord: { path: 'C:/Users/me/Videos/2026-10-11 19-04-11.mp4', fileName: '2026-10-11 19-04-11.mp4' }, strikeAction: { player: 'p1' }, setStart: { newSet: true }, resultConfirmed: { score: '2-1' }, startggMatch: { score: '2-1' } };

export function triggerSchema(type: FlowTrigger['type'], samples: Record<string, unknown>): SchemaRow[] {
	const own = { ...samples, ...TRIGGER_SAMPLES[type] };
	const sent = type === 'appCall' ? Object.keys(own).filter((key) => SENT_KEY.test(key)).map((key) => [key, keyInfo(key, [type])!]) : [];
	return [...sent, ...Object.entries(KEY_INFO[type] ?? {})].map(([key, meaning]) => ({ key, label: keyLabel(key, [type]), meaning, example: own[key] ?? null, type: typeOf(own[key]) }));
}

/** What a value in the answer of a web request is. */
export const answerAbout = (key: string, card: { key?: string; answer?: string[] }): string =>
	key === card.key?.trim() ? 'All of the answer. As text; the parts of JSON have their own names.'
	: key.endsWith('.statusCode') ? 'What the site said to the request, 200 = fine. 404 = nothing there, 500 = the site has a problem…'
	: key in answerLists(card) ? 'A list in the answer. For "Set media", a List card and formulas like count(…).'
	: key.endsWith('.count') ? 'How many items the list has.'
	: 'From the answer. Behind a list 1 is the first item, 2, 3… the others.';

/** What an action card hands to the cards after it (none for most). `itemFields`: what the items of a list have. */
export function actionSchema(action: { type: string; key?: string; answer?: string[]; fields?: unknown; sql?: unknown; about?: string }, itemFields: (list: string) => string[] = () => []): SchemaRow[] {
	const k = action.key?.trim() ?? '';
	const row = (key: string, type: string, meaning: string, example: unknown = null): SchemaRow => ({ key, label: keyLabel(key, [], [...namesIn(k), ...fieldNames(action)]), type, meaning, example });
	if (action.type === 'askAi')
		return fieldsOf(action).flatMap((f) => {
			const example = { text: 'What a game!', number: 7, yesNo: true, choice: choicesOf(f)[0] ?? null }[f.kind];
			return f.name ? [row(f.name, typeOf(example), f.about || 'What the AI answered.', example)] : [];
		});
	if (action.type === 'obsSaveReplay')
		return [
			row('file', 'text', RUN_KEY_INFO.file, '3f9a1c27b0e4'),
			row('path', 'text', RUN_KEY_INFO.path, 'C:/Videos/Froggi game 2 2026-10-30.mp4'),
			row('fileSeconds', 'number', RUN_KEY_INFO.fileSeconds, 30),
			row('savedAt', 'number', RUN_KEY_INFO.savedAt, 1791753170000),
		];
	if (action.type === 'overlayPicture' || action.type === 'obsPicture')
		return [row('picture', 'text', RUN_KEY_INFO.picture, '8b2e4d90c1fa'), row('picturePath', 'text', RUN_KEY_INFO.picturePath, 'C:/Pictures/Froggi/Tournament 2026-10-30 19.42.10.png')];
	if (action.type === 'obsStopRecording')
		return [row('recording', 'text', RUN_KEY_INFO.recording, '5d7c1b9e20af'), row('recordingPath', 'text', RUN_KEY_INFO.recordingPath, 'C:/Videos/Nova vs Kite.mp4')];
	if (action.type === 'httpPost') return answerKeys(action).map((key) => row(key, key.endsWith('.statusCode') || key.endsWith('.count') ? 'number' : 'value', answerAbout(key, action)));
	if (action.type === 'calculate' && k) return [row(k, 'number', isShared(k) ? 'The result of the formula. All flows and overlays have it, also after a restart.' : 'The result of the formula. Stays until a Clear values card clears it.', 42)];
	const found: SchemaRow[] = action.type === 'lookUp' ? columnsOf(action.sql).filter(Boolean).map((c) => ({ ...row(c, 'value', action.about ?? ''), label: words(c) })) : [];
	for (const list of action.type === 'list' || action.type === 'lookUp' ? namesIn(k) : []) {
		const fields = itemFields(list), field = fields.find((f) => f !== 'added') ?? 'score';
		found.push(
			row(`${list}.count`, 'number', 'How many items the list has.', 5),
			...fields.map((f) => row(`${list}.1.${f}`, f === 'added' ? 'number (ms)' : 'value', f === 'added' ? 'When the 1st item was added, in milliseconds. 2, 3… for the others.' : 'From the 1st item. 2, 3… for the others.', f === 'added' ? 1791753170000 : null)),
			row(`${list}.first.${field}`, 'value', 'From the first item.'),
			row(`${list}.last.${field}`, 'value', 'From the last item.'),
			row(`${list}[0].${field}`, 'value', 'By position from 0. [-1] = the last, [-2] = the one before, [i] = the position a Calculate card made.'),
		);
	}
	return found;
}

/** {{state.strike…}} — what every field means (`<stage>` = fountainOfDreams, battlefield, finalDestination, dreamLand, yoshisStory, pokemonStadium; `<n>` = 1, 2, 3…). */
export const STRIKE_STATE_INFO: Record<string, string> = {
	'state.strike.phase': 'charSelect, rps, rpsResult, striking, stageBan, stagePick, charLock, charPick, playing or setComplete. Where the set is now.',
	'state.strike.gameNumber': 'The game being played or set up. 1, 2, 3…',
	'state.strike.bestOf': 'The set\'s length. 3 or 5.',
	'state.strike.round': 'From start.gg, or typed when the set started. E.g. "Winners Final", else empty.',
	'state.strike.score.p1': 'Games won. Player (team) 1\'s.',
	'state.strike.score.p2': 'Games won. Player (team) 2\'s.',
	'state.strike.turn.player': 'p1 or p2, empty when it is both or nobody. Who must act now.',
	'state.strike.turn.name': 'Who must act now, by name. Empty: both or nobody.',
	'state.strike.turn.action': 'pickCharacter, rps, chooseStrikeOrder, strike, ban, pick, answerAgreement, play or done. The next step of the set.',
	'state.strike.p1.name': 'As typed on the Dashboard. Player (team) 1\'s name (p2.… is the same for Player 2).',
	'state.strike.p1.character': 'What they play in this game. Their character name, e.g. "Falco".',
	'state.strike.p1.partnerCharacter': 'What their partner plays, in doubles. The character name.',
	'state.strike.p1.rps': 'rock, paper or scissors. The hand they chose.',
	'state.strike.p1.dsr': 'The stages they may not pick again. They already won there; joined with commas.',
	'state.strike.rpsWinner': 'p1 or p2. Who won rock paper scissors.',
	'state.strike.stage': 'Where this game is played. The stage name, else empty.',
	'state.strike.history.<n>.order': 'Its number in the set. The n-th strike / ban / pick, 1 = the first.',
	'state.strike.history.<n>.game': 'In which game it was.',
	'state.strike.history.<n>.action': 'strike, ban or pick. strike = game 1, ban = by the last winner.',
	'state.strike.history.<n>.stage': 'Which stage it was. Its name.',
	'state.strike.history.<n>.stageKey': 'The stage in one word, for programs. Its key in stages, e.g. dreamLand.',
	'state.strike.history.<n>.player': 'p1 or p2: who did it. Empty: game 1\'s stage left over.',
	'state.strike.history.<n>.name': 'Who did it, by name. Empty: game 1\'s stage left over.',
	'state.strike.stages.<stage>.name': 'The stage\'s name.',
	'state.strike.stages.<stage>.status': 'available, locked, struck, banned, dsr or picked. dsr = the picker already won there.',
	'state.strike.stages.<stage>.isAvailable': 'It can still be chosen. true / false.',
	'state.strike.stages.<stage>.isLocked': 'It can\'t be used now. true / false, e.g. a counterpick in game 1.',
	'state.strike.stages.<stage>.isStruck': 'Struck in game 1. true / false.',
	'state.strike.stages.<stage>.isBanned': 'The last winner banned it for this game. true / false.',
	'state.strike.stages.<stage>.isDsr': 'The one who picks won there before and may not choose it. true / false.',
	'state.strike.stages.<stage>.isPicked': 'This game is played there. true / false.',
	'state.strike.stages.<stage>.by': 'p1 or p2: who struck, banned or picked it. This game.',
	'state.strike.stages.<stage>.byName': 'Who struck, banned or picked it, by name. This game.',
	'state.strike.stages.<stage>.order': 'Its place among this game\'s strikes, bans and pick. 1 = the first.',
};

/** The {{state.strike…}} schema rows, with examples from a sample state. */
export function strikeStateSchema(sample: Record<string, unknown>): SchemaRow[] {
	return Object.entries(STRIKE_STATE_INFO).map(([key, meaning]) => {
		const sampleKey = key.replace('<n>', '6').replace('<stage>', 'finalDestination');
		return { key, label: keyLabel(sampleKey), meaning, example: sample[sampleKey] ?? null, type: typeOf(sample[sampleKey]) };
	});
}

/** Rows → a nested sample object ({"a.b": 1} → { a: { b: 1 } }); `<n>` / `[0]` rows are left out. */
export function sampleObject(rows: SchemaRow[], strip = ''): Record<string, unknown> {
	const root: Record<string, unknown> = {};
	for (const r of rows) {
		if (/[<[]/.test(r.key)) continue;
		const parts = r.key.slice(strip.length).split('.');
		let node = root;
		parts.slice(0, -1).forEach((p) => (node = (node[p] ??= {}) as Record<string, unknown>));
		node[parts[parts.length - 1]] = r.example;
	}
	return root;
}
