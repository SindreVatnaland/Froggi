import { SENT_KEY } from './appCall';
import { flattenState, SAMPLE_GAME_STATE, type FlowGameState, type FlowMe } from './flowState';
import type { FlowTrigger } from '../models/types/flow';
import { isShared, sharedName } from './sharedValues';

/**
 * Plain names for the {{keys}} of flows. A flow keeps {{state.players.1.percent}}; the editor and its cards show
 * "Player 1 percent", and so does the AI when it talks about one.
 * test/unit/flowLabels.test.ts: every key has a name, and two different values of a flow never look the same.
 */

const PLAYER_START = { name: 'name', character: 'character', connectCode: 'connect code', port: 'port', team: 'team color' };
const RECORD = { rank: 'Rank', rating: 'Rating', wins: 'Wins', losses: 'Losses', leaderboardPlacement: 'Leaderboard place' };

/** Per When card, because the same key can be somebody else: `playerName` is the attacker's when a punish ends. */
const TRIGGER_NAMES: Record<FlowTrigger['type'], Record<string, string>> = {
	sceneChange: { scene: 'New scene' },
	controllerCombo: { buttons: 'Buttons held' },
	gameStart: {
		stage: 'Stage', mode: 'Game mode', isTeams: 'Is it doubles', bestOf: 'Best of', gameNumber: 'Game number', newSet: 'Is it a new set',
		...Object.fromEntries([1, 2, 3, 4].flatMap((n) => Object.entries(PLAYER_START).map(([f, name]) => [`players.${n}.${f}`, `Player ${n} ${name}`]))),
		'rules.stocks': 'Stocks at the start', 'rules.timerMinutes': 'Timer in minutes', 'rules.friendlyFire': 'Can teammates hit each other',
	},
	gameEnd: { stage: 'Stage', method: 'How it ended', score: 'Set score' },
	damageTaken: { playerName: 'Player name', percent: 'Percent', damage: 'Damage', player: 'Player', isCurrentPlayer: 'Is it you' },
	stockLost: { playerName: 'Player name', stocksLeft: 'Stocks left', player: 'Player', isCurrentPlayer: 'Is it you' },
	sequence: {
		playerName: 'Attacker name', character: 'Attacker character', player: 'Attacker', isCurrentPlayer: 'Is it you',
		victimName: 'Opponent name', victimCharacter: 'Opponent character', victim: 'Opponent', victimStocksLeft: 'Opponent stocks left',
		victimIsCpu: 'Is the opponent a CPU', victimInputsPerSecond: 'Opponent inputs per second',
		damage: 'Damage dealt', hits: 'Hits', didKill: 'Did it kill', gameEnding: 'Did it win the game', teamKills: 'Team KOs in 5 seconds',
		startPercent: 'Percent before', endPercent: 'Percent after', seconds: 'Length in seconds', hitsPerSecond: 'Hits per second',
		moves: 'Moves', lastMove: 'Last move', offstage: 'Was it off stage', kind: 'Punish or combo', openingType: 'How it started',
		winChanceBefore: 'Win chance before', winChanceAfter: 'Win chance after', winChanceSwing: 'Win chance change', setChanceSwing: 'Set win chance change',
		gameStocksLeft: 'All stocks left', gameStocksTotal: 'All stocks at the start',
		startTime: 'Start time', endTime: 'End time', startFrame: 'Start frame', endFrame: 'End frame',
	},
	comboHits: {
		playerName: 'Attacker name', hits: 'Hits', damage: 'Damage dealt', percent: 'Opponent percent', character: 'Attacker character', victimName: 'Opponent name', victimCharacter: 'Opponent character',
		moves: 'Moves', lastMove: 'Last move', isCurrentPlayer: 'Is it you', player: 'Attacker', victim: 'Opponent',
	},
	rankChange: {
		playerName: 'Player name', rank: 'New rank', rating: 'New rating', ratingChange: 'Rating change', rankChanged: 'Is it another rank', connectCode: 'Connect code',
		...Object.fromEntries(['before', 'after'].flatMap((side) => Object.entries(RECORD).map(([f, name]) => [`${side}.${f}`, `${name} ${side}`]))),
	},
	setStart: { p1Name: 'Player 1 name in the set', p2Name: 'Player 2 name in the set', bestOf: 'Best of', ruleset: 'Singles or doubles', newSet: 'Is it a new set' },
	setEnd: { p1Name: 'Player 1 name in the set', p2Name: 'Player 2 name in the set', score: 'Set score', winner: 'Winner of the set', cancelled: 'Was it cancelled' },
	resultConfirmed: { result: 'Result in words', winner: 'Winner of the set', score: 'Set score', p1Name: 'Player 1 name in the set', p2Name: 'Player 2 name in the set', round: 'Round of the set', dq: 'Was it a DQ', corrected: 'Was it corrected' },
	startggMatch: { what: 'What happened', match: 'Match in words', p1Name: 'Player 1 name in the match', p2Name: 'Player 2 name in the match', score: 'Match score', round: 'Round of the match', place: 'Station or stream', winner: 'Winner of the match', dq: 'Was it a DQ', corrected: 'Was it corrected' },
	dolphinConnection: { connected: 'Is Dolphin connected' },
	strikeAction: { playerName: 'Player name', stage: 'Stage', character: 'Character', rps: 'Rock paper scissors', event: 'What happened', phase: 'Striking phase', player: 'Player' },
	obsReplaySaved: { fileName: 'File name', path: 'File path' },
	obsSceneChange: { scene: 'New OBS scene' },
	obsStream: {},
	obsRecord: { fileName: 'File name', path: 'File path' },
	appCall: { body: 'Everything it sent' },
	every: {},
};

/** After "OBS: save replay", and behind an Error output. */
const RUN_NAMES: Record<string, string> = { error: 'What went wrong', file: 'Saved replay', path: 'File path', fileSeconds: 'Saved seconds', savedAt: 'Saved at', picture: 'Saved picture', picturePath: 'Picture path', recording: 'Recording', recordingPath: 'Recording path' };

/**
 * The game state: [key below "state.", its group in "Insert a value", its name there, its name on a card (when that needs
 * more words), what it is (when the name doesn't say it)]. # = a number: $1, $2 in the names. @ = a stage: $@.
 * In a numbered group the name on a card is the group's and the value's: "Player 1" + "Percent".
 */
type Row = [key: string, group: string, name: string, label?: string, about?: string];
const fight = (scope: 'game' | 'match', words: string): Row[] => [
	[`players.#.fight.${scope}.damage`, 'Player $1', `Damage dealt ${words}`],
	[`players.#.fight.${scope}.kos`, 'Player $1', `KOs ${words}`],
	[`players.#.fight.${scope}.deaths`, 'Player $1', `Stocks lost ${words}`],
	[`players.#.fight.${scope}.koPercent`, 'Player $1', `KO percents ${words}, added up`, undefined, 'Divided by the KOs: the average percent they KO at'],
	[`players.#.fight.${scope}.deathPercent`, 'Player $1', `Death percents ${words}, added up`, undefined, 'Divided by the stocks lost: the average percent they die at'],
];
const OF_SET = 'Only in a set started on the Dashboard';
const side = (p: 'p1' | 'p2', n: 1 | 2): Row[] => [
	[`strike.${p}.name`, `Stage striking/Player ${n}`, 'Name', `Player ${n} name in the set`, OF_SET],
	[`strike.score.${p}`, `Stage striking/Player ${n}`, 'Score', `Player ${n} score in the set`, OF_SET],
	[`strike.${p}.character`, `Stage striking/Player ${n}`, 'Character', `Player ${n} character in the set`, OF_SET],
	[`strike.${p}.partnerCharacter`, `Stage striking/Player ${n}`, "Partner's character", `Player ${n} partner's character`],
	[`strike.${p}.rps`, `Stage striking/Player ${n}`, 'Rock paper scissors', `Player ${n} rock paper scissors`],
	[`strike.${p}.dsr`, `Stage striking/Player ${n}`, 'Stages already won', `Stages Player ${n} already won`],
];
/** The group of the values Froggi keeps for you, as the page Values calls them, and where they come from. */
export const READY_MADE = 'My stats';
export const MY_STATS_FROM = 'Froggi counts them from Slippi and your game history.';
const ROWS: Row[] = [
	['me.rating', READY_MADE, 'My rating', undefined, 'On Slippi, this season'],
	['me.peakRating', READY_MADE, 'My peak rating', undefined, 'You can correct it under Values'],
	['me.rank', READY_MADE, 'My rank', undefined, 'On Slippi, from your fifth ranked set of a season on'],
	['me.winsToday', READY_MADE, 'My wins today', undefined, 'Games, in singles on Slippi'],
	['me.lossesToday', READY_MADE, 'My losses today', undefined, 'Games, in singles on Slippi'],
	['me.winRateToday', READY_MADE, 'My win rate today', undefined, 'In percent'],
	['me.winStreak', READY_MADE, 'My win streak', undefined, 'Games won in a row, in singles on Slippi'],
	['me.bestWinStreak', READY_MADE, 'My best win streak', undefined, 'The most games won in a row'],

	['players.#.name', 'Player $1', 'Name'],
	['players.#.character', 'Player $1', 'Character'],
	['players.#.percent', 'Player $1', 'Percent'],
	['players.#.stocks', 'Player $1', 'Stocks left'],
	['players.#.isCurrentPlayer', 'Player $1', 'Is it you', 'Is Player $1 you'],
	['players.#.connectCode', 'Player $1', 'Connect code'],
	['players.#.displayName', 'Player $1', 'Display name'],
	['players.#.tag', 'Player $1', 'In-game tag'],
	['players.#.port', 'Player $1', 'Port'],
	['players.#.team', 'Player $1', 'Team color'],
	['players.#.rank.rank', 'Player $1', 'Rank'],
	['players.#.rank.rating', 'Player $1', 'Rating'],
	['players.#.rank.leaderboardPlacement', 'Player $1', 'Leaderboard place'],
	...fight('game', 'this game'),
	...fight('match', 'this set'),
	['players.#.characterId', 'Player $1', 'Character number'],
	['players.#.costume', 'Player $1', 'Costume number'],

	['teams.#.players', 'Doubles/Team $1', 'Players'],
	['teams.#.score', 'Doubles/Team $1', 'Score'],
	['teams.#.stocks', 'Doubles/Team $1', 'Stocks left'],
	['teams.#.percent', 'Doubles/Team $1', 'Percents, added up'],
	['teams.#.color', 'Doubles/Team $1', 'Color'],

	['stage.name', 'Game', 'Stage', 'Current stage'],
	['match.gameNumber', 'Game', 'Game number'],
	['mode', 'Game', 'Game mode', undefined, 'local, direct, teams, unranked or ranked'],
	['format', 'Game', 'Singles or doubles'],
	['isTeams', 'Game', 'Is it doubles'],
	['odds.game.#', 'Game', 'Player $1 win chance', undefined, 'In percent. In doubles: Team $1'],
	['odds.secondsLeft', 'Game', 'Seconds left', undefined, 'On the game timer'],
	['rules.stocks', 'Game', 'Stocks at the start'],
	['rules.timerMinutes', 'Game', 'Timer in minutes'],
	['rules.friendlyFire', 'Game', 'Can teammates hit each other'],
	['rules.isPAL', 'Game', 'Is it PAL'],
	['rules.isFrozenPS', 'Game', 'Is Pokémon Stadium frozen'],
	['stage.id', 'Game', 'Stage number', 'Current stage number'],
	['match.id', 'Game', 'Match ID'],

	['score.#', 'Set', 'Player $1 score', undefined, 'Games won, in a match of Bingo or Iron Man rounds. In doubles: Team $1'],
	['match.bestOf', 'Set', 'Best of'],
	['strike.round', 'Set', 'Round', undefined, 'From start.gg, or typed when the set started'],
	['links.players', 'Set', "Players' link", undefined, 'Opens the page where both players pick, until the set is over. Needs Tailscale or ngrok'],
	['odds.set.#', 'Set', 'Player $1 set win chance', undefined, 'In percent. In doubles: Team $1'],
	['set.isActive', 'Set', 'Is a set running', undefined, 'Started on the Dashboard, or a match of Bingo or Iron Man, and not over yet'],
	['set.isComplete', 'Set', 'Is the set over'],
	['odds.stockSeconds.avg', 'Set', 'Average seconds per stock', undefined, 'Of the stocks lost so far'],
	['odds.stockSeconds.min', 'Set', 'Shortest stock in seconds'],
	['odds.stockSeconds.max', 'Set', 'Longest stock in seconds'],
	['odds.stockSeconds.count', 'Set', 'Stocks lost by everyone', undefined, 'In this set'],

	['strike.phase', 'Stage striking', 'Phase', 'Striking phase'],
	['strike.stage', 'Stage striking', 'Stage to play'],
	['strike.turn.name', 'Stage striking', 'Whose turn'],
	['strike.turn.action', 'Stage striking', 'What they must do'],
	['strike.turn.player', 'Stage striking', 'Whose turn, p1 or p2'],
	['strike.rpsWinner', 'Stage striking', 'RPS winner, p1 or p2'],
	['strike.gameNumber', 'Stage striking', 'Game number', 'Striking game number'],
	['strike.bestOf', 'Stage striking', 'Best of', 'Striking best of'],
	...side('p1', 1),
	...side('p2', 2),
	['strike.stages.@.status', 'Stage striking/Stages/$@', 'Status', '$@ status'],
	['strike.stages.@.isAvailable', 'Stage striking/Stages/$@', 'Is it available', 'Is $@ available'],
	['strike.stages.@.isStruck', 'Stage striking/Stages/$@', 'Is it struck', 'Is $@ struck'],
	['strike.stages.@.isBanned', 'Stage striking/Stages/$@', 'Is it banned', 'Is $@ banned'],
	['strike.stages.@.isPicked', 'Stage striking/Stages/$@', 'Is it picked', 'Is $@ picked'],
	['strike.stages.@.isLocked', 'Stage striking/Stages/$@', 'Is it locked', 'Is $@ locked'],
	['strike.stages.@.isDsr', 'Stage striking/Stages/$@', 'Did the picker already win there', 'Did the picker already win on $@', 'Only while a stage is banned or picked'],
	['strike.stages.@.byName', 'Stage striking/Stages/$@', 'Who struck, banned or picked it', 'Who struck, banned or picked $@'],
	['strike.stages.@.by', 'Stage striking/Stages/$@', 'Who struck, banned or picked it, p1 or p2', 'Who struck, banned or picked $@, p1 or p2'],
	['strike.stages.@.order', 'Stage striking/Stages/$@', 'Place in the order', '$@ place in the order'],
	['strike.stages.@.name', 'Stage striking/Stages/$@', 'Name', '$@ name'],
	['strike.history.#.name', 'Stage striking/Choices so far/Choice $1', 'Who', 'Who made choice $1'],
	['strike.history.#.action', 'Stage striking/Choices so far/Choice $1', 'Strike, ban or pick', 'Choice $1 kind'],
	['strike.history.#.stage', 'Stage striking/Choices so far/Choice $1', 'Stage'],
	['strike.history.#.game', 'Stage striking/Choices so far/Choice $1', 'Game number'],
	['strike.history.#.order', 'Stage striking/Choices so far/Choice $1', 'Number'],
	['strike.history.#.player', 'Stage striking/Choices so far/Choice $1', 'Who, p1 or p2', 'Who made choice $1, p1 or p2'],
	['strike.history.#.stageKey', 'Stage striking/Choices so far/Choice $1', 'Stage in one word'],

	['minigame.game', 'Bingo and Iron Man', 'Which one is played', undefined, 'Bingo or Iron Man'],
	['minigame.mine', 'Bingo and Iron Man', 'My progress', undefined, 'Tiles, lines or characters done in this round'],
	['minigame.theirs', 'Bingo and Iron Man', "Friend's progress"],
	['minigame.goal', 'Bingo and Iron Man', 'Goal', 'Goal of the round', 'So many win the round'],
	['minigame.unit', 'Bingo and Iron Man', 'What is counted', undefined, 'tiles, lines or characters'],
	['minigame.me', 'Bingo and Iron Man', 'My name'],
	['minigame.friend', 'Bingo and Iron Man', "Friend's name"],
	['minigame.round', 'Bingo and Iron Man', 'Round number', undefined, 'Only against a friend'],
	['minigame.roundWinner', 'Bingo and Iron Man', 'Winner of the round', undefined, 'Empty while it is played. draw when nobody won it'],

	['startgg.name', 'start.gg', 'Tournament'],
	['startgg.event', 'start.gg', 'Event'],
	['startgg.entrants', 'start.gg', 'Entrants'],
	['startgg.set.seeds.#', 'start.gg', 'Player $1 seed'],
	['startgg.set.wins.#', 'start.gg', 'Player $1 head to head wins', undefined, 'Sets won against each other before this one'],
	['startgg.set.upset', 'start.gg', 'How big an upset', undefined, '0 = no upset'],
	['startgg.set.lowerLeads', 'start.gg', 'Is the lower seed ahead'],
	['startgg.standings.#.name', 'start.gg/Standings/Top $1', 'Name'],
	['startgg.standings.#.place', 'start.gg/Standings/Top $1', 'Place'],
	['startgg.standings.#.won', 'start.gg/Standings/Top $1', 'Sets won'],
	['startgg.standings.#.lost', 'start.gg/Standings/Top $1', 'Sets lost'],
	['startgg.standings.#.seed', 'start.gg/Standings/Top $1', 'Seed'],
	['startgg.set.earlier.#.tournament', 'start.gg/Earlier sets/Earlier set $1', 'Tournament'],
	['startgg.set.earlier.#.round', 'start.gg/Earlier sets/Earlier set $1', 'Round'],
	['startgg.set.earlier.#.score.#', 'start.gg/Earlier sets/Earlier set $1', 'Player $2 score', 'Earlier set $1, Player $2 score'],
	['startgg.set.earlier.#.won', 'start.gg/Earlier sets/Earlier set $1', 'Winner, 1 or 2'],

	['lastGame.stage.name', 'Last game', 'Stage', 'Stage of the last game'],
	['lastGame.score.#', 'Last game', 'Player $1 score', 'Player $1 score after the last game'],
	['lastGame.gameEndMethod', 'Last game', 'How it ended', 'How the last game ended', 'game, time, no_contest or resolved'],
	['lastGame.mode', 'Last game', 'Game mode', 'Mode of the last game', 'local, direct, teams, unranked or ranked'],
	['lastGame.timestamp', 'Last game', 'When it ended', 'When the last game ended'],
	['lastGame.lrasInitiatorIndex', 'Last game', 'Port of who quit, minus 1', 'Port of who quit the last game, minus 1', '0 = port 1, 3 = port 4, -1 = nobody quit'],
	['lastGame.stage.id', 'Last game', 'Stage number', 'Stage number of the last game'],

	['time.date', 'Date and time', 'Date', undefined, 'Year, month and day'],
	['time.clock', 'Date and time', 'Time', undefined, 'On a 24-hour clock'],
	['time.dateTime', 'Date and time', 'Date and time'],
	['time.now', 'Date and time', 'Now in milliseconds', undefined, 'To calculate with'],
	['time.today', 'Date and time', 'Start of today', undefined, 'Midnight, in milliseconds'],

	['scene', 'Froggi and OBS', "Froggi's scene", undefined, 'waitingForDolphin, menu, inGame, postGame, postSet, rankChange or strikePhase'],
	['obs.scene', 'Froggi and OBS', 'OBS scene'],
	['obs.replayBuffer', 'Froggi and OBS', 'Is the replay buffer on'],
	['obs.streaming', 'Froggi and OBS', 'Is OBS streaming'],
	['obs.recording', 'Froggi and OBS', 'Is OBS recording'],
	['replay.file', 'Froggi and OBS', "This game's replay", undefined, 'For a list the Highlight Replay element plays'],
	['links.tailscale', 'Froggi and OBS', 'Tailscale address'],
	['links.ngrok', 'Froggi and OBS', 'ngrok address'],
];
const BY_KEY = new Map(ROWS.map((row, order) => [row[0], { row, order }]));
const STAGES = SAMPLE_GAME_STATE.strike?.stages ?? {};
const lower = (words: string) => (/^[A-Z][a-z]/.test(words) ? words[0].toLowerCase() + words.slice(1) : words);

/** Where a {{state.…}} key is in "Insert a value", and its names. null = Froggi has no name for it. */
function place(key: string) {
	const numbers: string[] = [];
	let stage = '';
	const path = key.slice('state.'.length).split('.').map((part, i, all) => {
		if (/^\d+$/.test(part)) return numbers.push(part) && '#';
		if (all[i - 1] === 'stages' && STAGES[part]) return (stage = STAGES[part].name) && '@';
		return part;
	});
	const found = key.startsWith('state.') ? BY_KEY.get(path.join('.')) : undefined;
	if (!found) return null;
	const fill = (words: string) => words.replace(/\$([12@])/g, (_, n: string) => (n === '@' ? stage : numbers[Number(n) - 1]));
	const [, where, name, label, about] = found.row;
	// Players 3 and 4 only exist in doubles.
	const group = (/^players\.[34]\./.test(key.slice('state.'.length)) ? `Doubles/${where}` : where).split('/').map(fill);
	return { order: found.order, numbers: numbers.map(Number), group, name: fill(name), label: fill(label ?? (/\$1$/.test(where) ? `${where.split('/').pop()} ${lower(name)}` : name)), about: about ? fill(about) : undefined };
}

/** Why one of your numbers is empty. */
const NOT_YET: Record<string, string> = {
	'state.me.rating': 'No ranked sets yet', 'state.me.peakRating': 'No ranked sets yet', 'state.me.rank': 'No rank yet this season',
	'state.me.winsToday': 'No games today', 'state.me.lossesToday': 'No games today', 'state.me.winRateToday': 'No games today',
	'state.me.winStreak': 'No games yet', 'state.me.bestWinStreak': 'No games yet',
};
export const notYet = (key: string): string | undefined => NOT_YET[key];

/** "Insert all" on a heading: what the whole of it is called in a flow (flowWhole.ts makes its JSON). These have values from several
 *  places; any other group is the part of the game state that its values have in common. */
export const WHOLE_GROUPS: Record<string, string> = {
	Game: 'state.game', Set: 'state.set', Doubles: 'state.doubles', 'Froggi and OBS': 'state.app', 'Stage striking/Player 1': 'state.strike.p1', 'Stage striking/Player 2': 'state.strike.p2',
};
/** With one in it, the values alone would say that one. */
const LIST_GROUPS: Record<string, string> = { 'Stage striking/Choices so far': 'state.strike.history', 'start.gg/Standings': 'state.startgg.standings', 'start.gg/Earlier sets': 'state.startgg.set.earlier' };
/** The group of a value in "Insert a value", as "Stage striking/Player 1". */
export const groupOf = (key: string): string | undefined => place(key)?.group.join('/');
const allRows = (g: ValueGroup): ValueRow[] => [...g.rows, ...g.groups.flatMap(allRows)];
const inCommon = ([first = [], ...others]: string[][]) => first.slice(0, others.reduce((n, path) => { let i = 0; while (i < n && path[i] === first[i]) i++; return i; }, first.length - 1)).join('.');
/** Gives every group the key of its whole. */
const nameWholes = (groups: ValueGroup[], above = ''): ValueGroup[] => {
	for (const g of groups) {
		const path = above + g.name;
		g.key = WHOLE_GROUPS[path] ?? LIST_GROUPS[path] ?? inCommon(allRows(g).map((r) => r.key.split('.')));
		nameWholes(g.groups, `${path}/`);
	}
	return groups;
};
let wholeNames: Map<string, string> | undefined;
/** "Player 1" for state.players.1, "Everything" for state. */
function wholeLabel(key: string): string | undefined {
	if (key === 'state') return 'Everything';
	if (!key.startsWith('state.')) return undefined;
	if (!wholeNames) {
		wholeNames = new Map();
		const add = (groups: ValueGroup[], above: string) => groups.forEach((g) => (wholeNames!.set(g.key!, above === 'Stage striking' && /^Player/.test(g.name) ? `${g.name} in the set` : g.name), add(g.groups, g.name)));
		add(stateValues(), '');
	}
	return wholeNames.get(key);
}

/** "playerName" → "Player name": the plain words of a key. */
export const words = (key: string) => {
	const text = key.replace(/^state\./, '').replace(/([a-z\d])([A-Z])/g, '$1 $2').replace(/[^A-Za-z\d]+/g, ' ').trim().toLowerCase();
	return text ? text[0].toUpperCase() + text.slice(1) : key;
};

/** One item of a list the flow made: gameList.count, gameList.1.score, gameList.last.score, gameList[-1].score, gameList[i].score.
 *  One in the answer of a web request has a longer name: drive.files.1.id. */
function listLabel(key: string, own: string[]): string | null {
	const [, list, dot, index, field] = key.match(/^([\w.]+?)(?:\.(count|first|last|\d+)|\[(-?\d+|\w+)\])(?:\.([\w.]+))?$/) ?? [];
	if (!list || !own.includes(list.split('.')[0])) return null;
	if (dot === 'count') return `How many in ${list}`;
	const n = dot ?? index;
	const where =
		n === 'first' || n === 'last' ? `${words(n)} in ${list}`
		: dot ? `Number ${n} in ${list}`
		: /^\d+$/.test(n) ? `Number ${Number(n) + 1} in ${list}`
		: n === '-1' ? `Last in ${list}`
		: /^-/.test(n) ? `Number ${n.slice(1)} from the end of ${list}`
		: `${list} at ${n}`;
	return field ? `${where}: ${field}` : where;
}

/**
 * The name of a key. `triggers` = the When cards it can come from (when they disagree on whose it is, the plain word:
 * "Player name"), `own` = the names of the flow's Calculate, List and web request cards. Those, and a key nobody knows: as typed.
 */
export function keyLabel(key: string, triggers: FlowTrigger['type'][] = [], own: string[] = []): string {
	if (key.startsWith('secret.')) return key.slice('secret.'.length);
	if (isShared(key)) return sharedName(key);
	if (own.includes(key) || key in {}) return key; // "constructor": a name every object has
	const listed = listLabel(key, own);
	if (listed) return listed;
	if (key.startsWith('item.')) return key === 'item.added' ? 'When it was added' : `Item ${key.slice('item.'.length)}`;
	if (SENT_KEY.test(key)) return key.replace(/^body\./, '').replace(/^query\./, 'In the address: '); // as the other app calls it
	const named = (types: FlowTrigger['type'][]) => {
		const names = [...new Set(types.flatMap((t) => TRIGGER_NAMES[t]?.[key] ?? []))];
		return names.length > 1 ? words(key) : names[0];
	};
	const [name, ...part] = key.split('.');
	const answered = part.length && own.includes(name) ? `${name}: ${part.join('.').replace(/^statusCode$/, 'status code')}` : undefined; // by a web request
	return named(triggers) ?? RUN_NAMES[key] ?? place(key)?.label ?? wholeLabel(key) ?? named(Object.keys(TRIGGER_NAMES) as FlowTrigger['type'][]) ?? answered ?? key;
}

/** The names of the game's values for the AI, one of each kind (players.1 for all four, p1 for both, battlefield for every stage). */
export const stateNames = (): string =>
	ROWS.filter(([key]) => !/\bp2\b/.test(key))
		.map(([key]) => key.replace(/#/g, '1').replace('@', 'battlefield'))
		.map((key) => `${key} = ${place(`state.${key}`)?.label}`)
		.join('; ');

/** What a {{state.…}} value is, when its name alone doesn't say it. */
export const stateAbout = (key: string): string | undefined => place(key)?.about ?? (key === 'state' ? 'Everything about the game, as JSON' : wholeLabel(key) && `Everything under ${wholeLabel(key)}, as JSON`);

/** A value as people read it: yes / no instead of true / false. */
export const showValue = (value: unknown): string =>
	value === true ? 'yes' : value === false ? 'no' : value === null || value === undefined || value === '' ? 'empty' : String(value);

export interface ValueRow {
	key: string;
	/** Its name in its group ("Percent"), and alone ("Player 1 percent"). */
	name: string;
	label: string;
	/** What it is, when the name doesn't say it. */
	about?: string;
	/** Why it is empty, when it is. */
	empty?: string;
	value: unknown;
}
export interface ValueGroup {
	name: string;
	/** What is in it right now: "Nova", "Battlefield, game 2". */
	hint: string;
	/** All of it as one value: "Insert all". */
	key?: string;
	rows: ValueRow[];
	groups: ValueGroup[];
}

/** What a When card hands on, for "Insert a value": the first ones, the rest folds out. What "The game now" has too is left out. */
export function triggerValues(schema: { key: string; label: string; meaning: string; example: unknown }[]): Pick<ValueGroup, 'rows' | 'groups'> {
	const rows = schema
		.filter(({ key }) => !/^(players|rules)\./.test(key))
		.map(({ key, label, meaning, example }) => ({ key, name: label, label, about: meaning.split(/\.(?=\s|$)/)[0], value: example }));
	const shown = rows.length > 12 ? 8 : rows.length;
	return { rows: rows.slice(0, shown), groups: rows.length > shown ? [{ name: 'More', hint: '', rows: rows.slice(shown), groups: [] }] : [] };
}

const TOP = ['Player 1', 'Player 2', 'Doubles', 'Game', 'Set', 'Stage striking', 'Bingo and Iron Man', 'start.gg', 'Last game', 'Date and time', 'Froggi and OBS', READY_MADE];

/** The values Froggi keeps for you, by the names they have together. */
export const readyMade = (me: FlowMe): ValueGroup => stateValues({ ...SAMPLE_GAME_STATE, me }).find((g) => g.name === READY_MADE)!;

/** The whole game state in groups for "Insert a value". Every value is there, also the ones that are empty right now. */
export function stateValues(state?: FlowGameState): ValueGroup[] {
	const sample = flattenState(SAMPLE_GAME_STATE, 'state');
	const now = state ? flattenState(state, 'state') : sample;
	const found = [...new Set([...Object.keys(sample), ...Object.keys(now)])]
		.flatMap((key) => {
			const at = place(key);
			return at ? [{ ...at, key }] : [];
		})
		.sort((a, b) => a.order - b.order || a.numbers[0] - b.numbers[0] || a.numbers[1] - b.numbers[1]);
	const root: ValueGroup = { name: '', hint: '', rows: [], groups: [] };
	for (const { key, group, name, label, about } of found) {
		let g = root;
		for (const part of group) {
			let next = g.groups.find((x) => x.name === part);
			if (!next) g.groups.push((next = { name: part, hint: '', rows: [], groups: [] }));
			g = next;
		}
		g.rows.push({ key, name, label, about, empty: notYet(key), value: now[key] ?? null });
	}
	const hint = (...parts: unknown[]) => parts.filter((p) => p !== null && p !== undefined && p !== '').join(', ');
	const { stage, match, score, startgg, strike, minigame, time, me } = state ?? SAMPLE_GAME_STATE;
	const hints: Record<string, string> = {
		[READY_MADE]: hint(me.rank, me.rating),
		Game: hint(stage?.name, match.gameNumber && `game ${match.gameNumber}`),
		Set: hint(`${score[1] ?? 0}-${score[2] ?? 0}`, match.bestOf && `best of ${match.bestOf}`),
		'Bingo and Iron Man': minigame ? hint(`${minigame.mine} of ${minigame.goal} ${minigame.unit}`) : '',
		'start.gg': startgg ? hint(startgg.name, strike?.round) : '',
		'Date and time': time.dateTime,
	};
	// A numbered group and a stage: its first value says which one it is.
	const fillHints = (groups: ValueGroup[], parent: string) => {
		for (const g of groups) {
			g.hint = hints[g.name] ?? (/\d$/.test(g.name) || parent === 'Stages' ? hint(g.rows[0]?.value) : '');
			fillHints(g.groups, g.name);
		}
	};
	fillHints(root.groups, '');
	return nameWholes(root.groups).sort((a, b) => TOP.indexOf(a.name) - TOP.indexOf(b.name));
}
