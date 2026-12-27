import { startCase, toLower } from 'lodash';
import type { Player } from '../../frontend/src/lib/models/types/slippiData';
import type { FrameEntryType } from '../../frontend/src/lib/models/types/slippiTypes';
import type { StrikeState } from '../../frontend/src/lib/models/types/stageStriking';
import { characterNameByExternalId } from '../../frontend/src/lib/models/constants/ids';
import { isSetComplete } from '../../frontend/src/lib/utils/gamePredicates';
import { teamDisplayName } from '../../frontend/src/lib/utils/teams';

/** What a game says on Discord. The lines, the buttons and the picture, without Discord itself. */
export const FROGGI_URL = 'https://sindrevatnaland.github.io/Froggi/';

export interface GameOnDiscord {
	/** ranked, unranked, direct, teams or local. */
	mode: string | undefined;
	stageId: number | null | undefined;
	score: number[];
	bestOf: number;
	/** As on the overlays: player 1 first. */
	players: Player[];
	teamNames: [string, string];
	set: StrikeState | undefined;
	frame?: FrameEntryType | null;
	/** The game is over and the next one hasn't started. */
	between: boolean;
	/** The live game's public address, when the person shares it. */
	live?: string;
}
export interface DiscordButton { label: string; url: string }

const SHORT = ['CF', 'DK', 'Fox', 'G&W', 'Kirby', 'Bowser', 'Link', 'Luigi', 'Mario', 'Marth', 'Mew2', 'Ness', 'Peach', 'Pika', 'ICs', 'Puff', 'Samus', 'Yoshi', 'Zelda', 'Sheik', 'Falco', 'YLink', 'Dr.M', 'Roy', 'Pichu', 'Ganon'];
const STAGES: Record<number, string> = {
	2: 'Fountain of Dreams', 3: 'Pokémon Stadium', 4: "Peach's Castle", 5: 'Kongo Jungle', 6: 'Brinstar', 7: 'Corneria', 8: "Yoshi's Story",
	9: 'Onett', 10: 'Mute City', 11: 'Rainbow Cruise', 12: 'Jungle Japes', 13: 'Great Bay', 14: 'Temple', 15: 'Brinstar Depths', 16: "Yoshi's Island",
	17: 'Green Greens', 18: 'Fourside', 19: 'Mushroom Kingdom', 20: 'Mushroom Kingdom II', 22: 'Venom', 23: 'Poké Floats', 24: 'Big Blue', 25: 'Icicle Mountain',
	27: 'Flat Zone', 28: 'Dream Land', 29: "Yoshi's Island", 30: 'Kongo Jungle', 31: 'Battlefield', 32: 'Final Destination',
};

/** Keep names short so the lines stay on one line (Discord best practice). */
export const shortName = (name: string | null | undefined, max = 12): string => {
	const n = (name ?? 'Player').trim();
	return n.length > max ? `${n.slice(0, max - 1)}…` : n;
};
/** One of the 26 to choose from: others have no picture. */
const character = (player: Player | undefined): string | undefined => SHORT[player?.characterId ?? -1] && characterNameByExternalId[player!.characterId!];
const isDoubles = ({ players }: GameOnDiscord) => players.length > 2;
/** Team 1 and team 2: the first two are one of each. */
const teams = ({ players }: GameOnDiscord) => [0, 1].map((i) => players.filter(({ teamId }) => teamId === players[i].teamId));

/** The set on the Dashboard, when the match on stream is its match. */
const ownSet = ({ set }: GameOnDiscord) => (set && set.phase !== 'lobby' && !set.elsewhere ? set : undefined);

/** Both sides by name: in a set as the host calls them, online by connect code, else by character. */
export function sideNames(game: GameOnDiscord): [string, string] {
	const inSet = !!ownSet(game);
	const name = (p: Player | undefined, i: number) => (inSet && p?.displayName) || p?.connectCode || p?.displayName || character(p) || `Player ${i + 1}`;
	if (!isDoubles(game)) return [0, 1].map((i) => shortName(name(game.players[i], i), 40)) as [string, string];
	return teams(game).map((team, i) => shortName(teamDisplayName(game.teamNames[i], team, `Team ${i + 1}`), 40)) as [string, string];
}

/** "Nova 1 - 0 Kite". Alone: the name. */
export function scoreLine(game: GameOnDiscord): string {
	const [one, two] = sideNames(game), [a = 0, b = 0] = game.score;
	return game.players.length < 2 ? one : `${one} ${a} - ${b} ${two}`;
}

/** "Ranked, game 2", "Winners Semi-Final, between games" */
export function gameLine(game: GameOnDiscord): string {
	const set = ownSet(game), [a = 0, b = 0] = game.score;
	const over = set ? set.phase === 'setComplete' : isSetComplete(game.score, game.bestOf);
	const title = set ? set.round?.trim() || `Best of ${set.bestOf}` : startCase(game.mode || 'local');
	return `${shortName(title, 60)}, ${!game.between ? `game ${a + b + 1}` : over ? 'set over' : 'between games'}`;
}

/** Player 1 at the left, player 2 at the right (docs/matchup, made by scripts/site/matchups.cjs). In doubles, or without a character: the stage. */
export function gamePicture(game: GameOnDiscord): { image: string; stage: string; text: string | undefined } {
	const stageId = game.stageId ?? 2, on = STAGES[stageId], stage = `stage_${stageId}`;
	const [one, two] = game.players, names = [character(one), character(two)];
	if (isDoubles(game) || !names[0] || !names[1]) return { image: stage, stage, text: on };
	return { image: `${FROGGI_URL}matchup/${one.characterId}-${two.characterId}.jpg`, stage, text: `${names[0]} vs ${names[1]}${on ? ` on ${on}` : ''}` };
}

const profile = (player: Player | undefined) => (player?.connectCode ? `https://slippi.gg/user/${player.connectCode.replace('#', '-')}` : undefined);

/** Two at the most, 32 characters each. Shared live: "Watch live" and both sides in one. Else a button for each side. */
export function gameButtons(game: GameOnDiscord): DiscordButton[] {
	const now = (player: Player) => game.frame?.players?.[player.playerIndex]?.post;
	const stocks = (player: Player) => now(player)?.stocksRemaining ?? (game.frame ? 0 : player.startStocks ?? 4);
	const percent = (player: Player) => `${(now(player)?.percent ?? 0).toFixed()}%`;
	const short = (player: Player) => SHORT[player.characterId!] ?? '?';
	const live = game.live ? [{ label: 'Watch live', url: game.live }] : [];
	let sides: DiscordButton[];
	if (isDoubles(game)) {
		const names = sideNames(game);
		const left = teams(game).map((team) => team.reduce((sum, p) => sum + stocks(p), 0)).map((n) => `${n} stock${n === 1 ? '' : 's'}`);
		sides = live.length ? [{ label: left.join(' vs '), url: game.live! }] : left.map((n, i) => ({ label: `${shortName(names[i], 20)} - ${n}`, url: FROGGI_URL }));
	} else {
		const [one, two] = game.players;
		if (!one || !two) sides = [{ label: 'Get Froggi', url: FROGGI_URL }];
		else if (live.length) sides = [{ label: `${short(one)} ${stocks(one)}, ${percent(one)} vs ${short(two)} ${stocks(two)}, ${percent(two)}`, url: profile(one) ?? FROGGI_URL }];
		else sides = [one, two].map((p) => ({ label: `${p.connectCode ? p.connectCode.split('#')[0] : shortName(p.displayName || 'Player')} - ${short(p)} - ${stocks(p)} - ${percent(p)}`, url: profile(p) ?? 'https://slippi.gg/leaderboards' }));
	}
	return [...live, ...sides].slice(0, 2).map(({ label, url }) => ({ label: label.slice(0, 32), url }));
}

/** "Diamond 2, 2104". Without a rank: nothing. */
export const rankLine = (rank: { rank?: string | null; rating?: number | null } | null | undefined): string | undefined =>
	!rank?.rank || rank.rank === 'UNRANKED' ? undefined : `${startCase(toLower(rank.rank))}${rank.rating ? `, ${rank.rating.toFixed(0)}` : ''}`;
