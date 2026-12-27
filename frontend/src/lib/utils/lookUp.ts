import { MELEE_CHARACTER_SKINS } from '../models/constants/meleeCharacterSkins';
import { CALC_KEY, type FlowAction } from '../models/types/flow';

/**
 * The flow card "Look up in my games": one SELECT over the game history and the library of highlights. The columns of the first row it finds become
 * values for the cards after it. People pick a ready one, their AI writes any other.
 */
export type LookUp = Extract<FlowAction, { type: 'lookUp' }>;

/** Games without a winner (warm-ups, a quit) count for none of these. */
const RECORD = 'count(won) AS games, sum(won) AS won, round(100 * avg(won)) AS percent';
/** total() is 0 where sum() is empty: before the first game this is 0-0 and not nothing. */
const SCORE = 'total(won) AS won, total(1 - won) AS lost';

/** Falco stands for the character that is picked. */
const EXAMPLE = 'Falco';
const VERSUS = { label: 'Win rate against a character', about: `Win rate against ${EXAMPLE}`, sql: `SELECT ${RECORD}\nFROM my_games\nWHERE opp_character = '${EXAMPLE}'` };
export const versus = (character: string) => ({ about: VERSUS.about.replace(EXAMPLE, character), sql: VERSUS.sql.replace(EXAMPLE, character) });

/** The library of highlights. Its columns are named as a flow's lists are, so all it finds plays as it is. */
const BEST = {
	Today: "\nWHERE date(at, 'localtime') = date('now', 'localtime')",
	'This week': "\nWHERE at > strftime('%Y-%m-%dT%H:%M', 'now', '-7 days')",
	'All time': '',
	Starred: '\nWHERE starred',
};
export type BestOf = keyof typeof BEST;
export const BEST_OF = Object.keys(BEST) as BestOf[];
export const best = (of: BestOf) => ({
	about: `Best highlights, ${of.toLowerCase()}`, key: 'bestHighlights',
	sql: `SELECT playerName, character, victimName, victimCharacter, score, replay, startFrame, endFrame, file, start, end\nFROM highlights${BEST[of]}\nORDER BY score DESC\nLIMIT 10`,
});
/** Of when a "Best highlights" lookup is. */
export const bestIn = (sql: string): BestOf | undefined => BEST_OF.find((of) => best(of).sql === sql);

/** What the card offers ready-made, the one with a character to pick first. `key`: the list it keeps its rows in. */
export const LOOK_UPS: { label: string; about: string; sql: string; key?: string }[] = [
	VERSUS,
	{
		label: 'Wins against who you play now', about: 'Wins and losses against this opponent',
		sql: `SELECT ${SCORE}\nFROM my_games\nWHERE opp_connect_code IN ({{state.players.1.connectCode}}, {{state.players.2.connectCode}})`,
	},
	{ label: 'Wins and losses today', about: 'Wins and losses today', sql: `SELECT ${SCORE}\nFROM my_games\nWHERE date(started_at, 'localtime') = date('now', 'localtime')` },
	{ label: 'Win streak', about: 'Win streak', sql: "SELECT count(*) AS streak\nFROM my_games\nWHERE won = 1 AND started_at > ifnull((SELECT max(started_at) FROM my_games WHERE won = 0), '')" },
	{ label: 'Win rate in your last 20 games', about: 'Win rate in the last 20 games', sql: `SELECT ${RECORD}\nFROM (SELECT won FROM my_games WHERE won IS NOT NULL ORDER BY started_at DESC LIMIT 20)` },
	// Few games count for less: 9 of 10 is better than 1 of 1.
	{ label: 'Your best stage', about: 'Best stage', sql: `SELECT stage AS best_stage, ${RECORD}\nFROM my_games\nGROUP BY stage\nHAVING count(won) > 0\nORDER BY (sum(won) + 1.0) / (count(won) + 2) DESC\nLIMIT 1` },
	{
		label: 'L-cancels in your last 20 games', about: 'L-cancels in the last 20 games',
		sql: 'SELECT round(100.0 * sum(hit) / sum(hit + missed)) AS percent\nFROM (SELECT my_l_cancel_success AS hit, my_l_cancel_fail AS missed FROM my_games ORDER BY started_at DESC LIMIT 20)',
	},
	{ label: 'Best highlights', ...best('This week') },
];

/** A ready one behind a card that hands on the same names would take the place of its values: it gets a number ({{percent_2}}). */
export function beside(sql: string, taken: string[]): string {
	const names = columnsOf(sql);
	let n = 1;
	while (names.some((name) => taken.includes(n > 1 ? `${name}_${n}` : name))) n++;
	return n > 1 ? names.reduce((text, name) => text.replace(` AS ${name}`, ` AS ${name}_${n}`), sql) : sql;
}
const withoutNumber = (sql: string) => sql.replace(/( AS \w+?)_\d+\b/g, '$1');

export const CHARACTERS = MELEE_CHARACTER_SKINS.map(({ name }) => name).sort();
/** The character a ready lookup is about. */
export const characterIn = (sql: string): string | undefined => CHARACTERS.find((name) => versus(name).sql === withoutNumber(sql));
/** Which of LOOK_UPS this SQL is. -1 = somebody's own. */
export const readyOf = (sql: string): number => (characterIn(sql) ? 0 : LOOK_UPS.findIndex((ready) => (bestIn(sql) ? !!ready.key : ready.sql === withoutNumber(sql))));

/** The names a SELECT gives its columns, before it has ever run. '' = one that has none ("count(*)", "*"). */
export function columnsOf(sql: unknown): string[] {
	// Texts, comments and everything in brackets hold commas, and a FROM of their own. '#': "count(*)" is no column called "count".
	let text = String(sql ?? '').replace(/('(?:[^']|'')*')|--[^\n]*|\/\*[^]*?\*\//g, (_, words) => (words ? '#' : ' '));
	for (let before = ''; before !== text; ) text = (before = text).replace(/\([^()]*\)/g, '#');
	const list = /\bselect\b(?:\s+distinct\b)?([^]*?)(?=\bfrom\b|\bunion\b|\border\b|\blimit\b|;|$)/i.exec(text)?.[1];
	return list === undefined ? [] : list.split(',').map((part) => /(?:\bas\s+|^\s*(?:\w+\s*\.\s*)?)(\w+)\s*$/i.exec(part)?.[1] ?? '');
}

/** What is wrong with a card. `taken` = the names of the flow's Calculate and List cards. */
export function lookUpProblems(card: { about?: unknown; sql?: unknown; key?: unknown }, taken: string[]): string[] {
	const is = 'Look up in my games', columns = columnsOf(card.sql), key = String(card.key ?? '').trim();
	const problems = columns.length ? [] : [`${is}: choose what to look up`];
	if (!String(card.about ?? '').trim()) problems.push(`${is} needs a name`);
	if (columns.some((name) => !CALC_KEY.test(name))) problems.push(`${is}: every column needs a name (count(*) AS games)`);
	if (key && !CALC_KEY.test(key)) problems.push(`${is}: a list needs a name (letters, digits, _): "${key}"`);
	for (const name of [...columns, key]) {
		if (name === 'secret') problems.push('The name "secret" is taken by stored passwords and tokens');
		else if (name !== key && taken.includes(name)) problems.push(`${is}: "${name}" is already the name of a Calculate or List card`);
	}
	return problems;
}
