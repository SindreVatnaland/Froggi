import { VisibilityToggle, type SelectedVisibilityCondition } from '../models/types/animationOption';
import { valueWords } from './valueConditions';

/**
 * What a condition or a trigger is called on screen. The names in VisibilityOption and AnimationTrigger never change:
 * overlays are saved with them.
 */
const stocks = (n: string) => `${n} stock${n === '1' ? '' : 's'}`;
const whose = (who: string) => (who === 'Current Player' ? 'Your' : `${spaced(who)}'s`);
const spaced = (who: string) => who.replace(/^Player(\d)$/, 'Player $1');
const stage = (name: string) => name.replace('Yoshis', "Yoshi's").replace('Pokemon', 'Pokémon');

const LABELS: Record<string, string> = {
	'Session Positive Win Rate': 'Your session win rate is 50% or better',
	'Session Positive Net Rating': 'Your session rating is even or up',
	'Game Running': 'The game is running',
	'Game Paused': 'The game is paused',
	'Radar Left': 'A player is off stage on the left',
	'Radar Right': 'A player is off stage on the right',
	'Doubles Game': 'The game is doubles',
	'Game Ready': '"Ready" is on screen',
	'Game Go': '"Go" is on screen',
	'Game Countdown': 'The last 5 seconds',
	'Game End': 'The game ended with a KO',
	'Game Time': 'The game ended on time',
	'Game Tie': 'The game ended in a tie',
	'Post Game Current Player Win': 'You won the last game',
	'Rank Stats Pre Update': 'Before the rating changes',
	'Rank Stats Post Update': 'After the rating has changed',
	'Rank Stats Match Won': 'You won the ranked match',
	'Game Mode Ranked': 'The game is ranked',
	'Game Mode Unranked': 'The game is unranked',
	'Game Mode Direct': 'The game is direct',
	'Rank Prediction Known': 'The rating at stake is known',
	'Rank Prediction Promotion Game': 'This game can raise your rank',
	'Rank Prediction Demotion Game': 'This game can lower your rank',
	'Strike Stage Final': 'The stage is chosen',
	'Strike: Any Stage Struck': 'Any stage is struck',
	'Strike: Stage Agreement Pending': 'The players are agreeing on a stage',
	'Strike: Game 1': 'It is game 1',
	'Strike: Current Striker Change': 'The striker changes',
	'Bingo Active': 'Bingo is running',
	'Minigame Alone': 'You play alone',
	'Minigame Friend': 'You play with a friend',
	'Minigame Friend Playing': "Your friend's game is running",
	'Minigame More Rounds': 'The match is best of 3 or 5',
	'Iron Man Active': 'Iron Man is running',
	'start.gg Set': 'The set is from start.gg',
	'start.gg Standings': 'There are top players',
	'start.gg Row Filled': 'Its row is filled',
	'start.gg Winner Known': 'Somebody has won the event',
	'start.gg Upset': 'It is an upset',
	'start.gg Lower Seed Leads': 'The lower seed is ahead',
	'start.gg Played Before': 'The two have played before',
	'Iron Man Carry-over Pending': 'Carry-over is pending',
	'Match Best Of Change': 'Best of changes',
	'Match Game Mode Change': 'The game mode changes',
	'Session Games Number Change': 'Your session games change',
};
const STATES: Record<string, string> = {
	Alive: 'is alive',
	Combo: 'has a combo of 3 or more',
	'Entering Halo': 'is coming back',
	'Off Stage': 'is off stage',
	'Left Side': 'is on the left side',
	'Right Side': 'is on the right side',
	'Off Stage Left': 'is off stage on the left',
	'Off Stage Right': 'is off stage on the right',
};
const PHASES: Record<string, string> = {
	RPS: 'rock paper scissors',
	'RPS Result': 'the RPS winner chooses',
	Striking: 'stages are struck',
	'Stage Ban': 'a stage is banned',
	'Stage Pick': 'a stage is picked',
	'Char Select': 'characters for game 1',
	'Character Pick (game 2+)': 'characters from game 2 on',
	Playing: 'the game is played',
	Complete: 'the set is over',
};
const RULES: [RegExp, (...m: string[]) => string | undefined][] = [
	[/^Game (\d)$/, (g) => `Game ${g} of the set`],
	[/^(Player \d) Score (\d)$/, (who, n) => `${who} has won ${n} game${n === '1' ? '' : 's'} or more`],
	[/^Post Game (Player \d) Win$/, (who) => `${who} won the last game`],
	[/^(Player \d) Won The Set$/, (who) => `${who} won the set`],
	[/^Post Game (Player \d) Stock (\d)$/, (who, n) => `${who} ended the last game with ${stocks(n)} or more`],
	[/^Post Game (\d) Summary Completed$/, (g) => `Game ${g} is finished`],
	[/^Post Game (\d) Summary (Current Player|Player \d) Win$/, (g, who) => `${who === 'Current Player' ? 'You' : who} won game ${g}`],
	[/^Post Game (\d) Summary (Player \d) Stock (\d)$/, (g, who, n) => `${who} ended game ${g} with ${stocks(n)} or more`],
	[/^(Team \d) Alive$/, (team) => `${team} has a player left`],
	[/^(Team \d) (Red|Blue|Green)$/, (team, color) => `${team} plays in ${color.toLowerCase()}`],
	[/^(Team \d) Stocks <= (\d)$/, (team, n) => `${team} has ${stocks(n)} or fewer`],
	[/^(?:(Team \d) Player 2|(Player \d)) (?:Stock (\d)|(.+))$/, (team, player, n, state) => (n || STATES[state] ? `${player ?? `${team}'s second player`} ${n ? `has ${stocks(n)} or more` : STATES[state]}` : undefined)],
	[/^Strike Phase: (.+)$/, (phase) => `Phase: ${PHASES[phase] ?? phase}`],
	[/^Strike (Player \d) Turn$/, (who) => `It is ${who}'s turn`],
	[/^Strike (Player \d|Either Player) RPS Selected$/, (who) => `${who === 'Either Player' ? 'Either player' : who} has picked in RPS`],
	[/^Strike (Player \d) Character Selected$/, (who) => `${who} has picked a character`],
	[/^Strike: (Player \d) Character Change$/, (who) => `${who} picks a character`],
	[/^Strike: (.+?) (Struck Or Banned|Struck|Disabled|Available|Locked|DSR Blocked|Picked)(?: \(Trigger\))?$/, (name, state) => `${stage(name)} is ${state === 'DSR Blocked' ? 'blocked by DSR' : state.toLowerCase()}`],
	[/^Iron Man (Player \d) Won$/, (who) => `${who} won the Iron Man`],
	[/^Iron Man Mode (.+)$/, (mode) => `The mode is ${mode === 'Full Roster' ? 'Full roster' : mode}`],
	[/^(Current Player|Player \d) Controller (.+)$/, (who, check) => `${whose(who)} controller: ${checkLabel(check)}`],
	[/^(Current Player|Player ?\d) (Percent Increase|Stock Loss)$/, (who, what) => (who === 'Current Player' ? `You ${what === 'Stock Loss' ? 'lose a stock' : 'take damage'}` : `${spaced(who)} ${what === 'Stock Loss' ? 'loses a stock' : 'takes damage'}`)],
	[/^(Current Player|Player ?\d) (Character|State|Technique|Tag|Score|Connect Code|Rating|Rank) Change$/, (who, what) => `${whose(who)} ${what === 'State' ? 'action state' : what.toLowerCase()} changes`],
	[/^(Slippi Stats|Session) (Wins|Losses|Rating Difference|Rating|Rank) Change$/, (of, what) => `Your ${of === 'Session' ? 'session ' : /^(Wins|Losses)$/.test(what) ? 'ranked ' : ''}${what.toLowerCase()} change${/s$/.test(what) ? '' : 's'}`],
];

/** One controller check ("L Fully Pressed", "C-Stick Up"). */
export const checkLabel = (check: string) =>
	check
		.replace('Analog Pressed', 'pressed a little')
		.replace('Fully Pressed', 'pressed all the way')
		.replace(/ (Pressed|Clicked|Up|Down|Left|Right)$/, (word) => word.toLowerCase())
		.replace(/^Stick/, 'stick')
		.replace('D-Pad', 'D-pad')
		.replace('C-Stick', 'C-stick');

export function optionLabel(option: string): string {
	if (LABELS[option]) return LABELS[option];
	for (const [pattern, words] of RULES) {
		const match = option.match(pattern);
		const label = match && words(...match.slice(1));
		if (label) return label;
	}
	return valueWords(option) ?? option;
}

/** Where a "not" goes. Anything else is said as "not: …": "Any stage is not struck" would be something else. */
const NOT: [RegExp, string][] = [
	[/^A player is /, 'No player is '],
	[/ has a /, ' has no '],
	[/ (is|are) /, ' $1 not '],
	[/ can /, ' cannot '],
	[/ (has|have) (won|played|picked) /, ' $1 not $2 '],
	[/ won /, ' did not win '],
	[/ ended /, ' did not end '],
];

/** The opposite of a condition, as somebody would say it. */
export function notLabel(option: string): string {
	const value = valueWords(option, true);
	if (value) return value;
	const label = optionLabel(option);
	const rule = /:|^(Any|Either|Somebody|There|Before|After) /.test(label) ? undefined : NOT.find(([pattern]) => pattern.test(label));
	return rule ? label.replace(...rule) : `not: ${label}`;
}

/** Inside a sentence: "and the game is running". Names keep their capital. */
export const midSentence = (label: string) => label.replace(/^(The|A|An|No|It|Its|This|There|You|Your|Any|Either|Somebody|Before|After|Phase)\b/, (word) => word.toLowerCase());

/** One condition of an element in words. It can have several answers, one of them is enough. `later`: it goes on after an "and". */
export const conditionWords = (condition: SelectedVisibilityCondition | undefined, later = false): string =>
	Object.entries(condition ?? {}).filter(([, state]) => state).map(([name, state], i) => {
		const answer = state === VisibilityToggle.False ? notLabel(name) : optionLabel(name);
		return later || i ? midSentence(answer) : answer;
	}).join(' or ');

/** When an element shows, for a sentence: "the game is not ranked and Player 1 is alive". Nothing = always. */
export function shownWhen(conditions: SelectedVisibilityCondition[] | undefined): string {
	const all = (conditions ?? []).map((condition) => conditionWords(condition, true)).filter(Boolean);
	return all.join(all.some((words) => words.includes(' or ')) ? ', and ' : ' and ');
}
