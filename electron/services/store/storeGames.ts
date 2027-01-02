// https://www.npmjs.com/package/electron-store
import Store from 'electron-store';
import type { GameStats, SetSides } from '../../../frontend/src/lib/models/types/slippiData';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import {
	getGameScore,
	hasGameBombRain,
	quitResult,
} from '../../../frontend/src/lib/utils/gamePredicates';
import type { GameStartType } from '../../../frontend/src/lib/models/types/slippiTypes';
import { decideSides, otherWinner, samePeople, turned, turnNamed, withSides } from '../../../frontend/src/lib/utils/sides';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { ElectronLiveStatsStore } from './storeLiveStats';
import { SqliteGame } from './../../services/sqlite/sqliteGames';
import type { Minigame } from '../../../frontend/src/lib/models/types/minigame';
import { isEqual, pick, pickBy } from 'lodash';
import crypto from 'crypto';
import { dateTimeNow } from '../../utils/functions';

/** Nothing happened for so long: a set or a score from before is over (Froggi was left open, or it is the next day). */
export const IDLE_MS = 3 * 60 * 60_000;

/** A finished game, as far as it tells who is who. */
export type Seats = Pick<GameStats, 'settings' | 'sides'>;
const seatsOf = ({ settings, sides }: Seats): Seats => ({ settings: pick(settings, ['isTeams', 'players']) as Seats['settings'], sides });
type Swap = 'sides' | 'team1' | 'team2';

const swapped = (sides: SetSides | null | undefined, kind: Swap): SetSides => {
	if (kind === 'sides') return turned(sides);
	const order = sides?.teamOrder ?? [false, false];
	return { swapped: !!sides?.swapped, teamOrder: kind === 'team1' ? [!order[0], order[1]] : [order[0], !order[1]] };
};
const time = (game: GameStats) => new Date(game.timestamp ?? 0).getTime();

@singleton()
export class ElectronGamesStore {
	private gameScore: number[] = [0, 0];
	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ClientEmitter') private clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronLiveStatsStore)) private storeLiveStats: ElectronLiveStatsStore,
		@inject(delay(() => SqliteGame)) private sqliteGame: SqliteGame,
		@inject('ElectronStore') private store: Store,
	) {
		this.log.info('Initializing Game Store');
		this.initEventListeners();
	}

	/** A new Slippi session with the same players continues the running set (default on). */
	getContinueSetAcrossSessions(): boolean {
		return (this.store.get('game.continueSetAcrossSessions') ?? true) as boolean;
	}

	setContinueSetAcrossSessions(enabled: boolean) {
		this.store.set('game.continueSetAcrossSessions', enabled);
		this.messageHandler.sendMessage('ContinueSetAcrossSessions', enabled);
	}

	getGameScore(): number[] {
		return this.gameScore;
	}

	setGameScore(score: number[] | undefined) {
		this.gameScore = score ?? [0, 0];
		console.log('Game Score:', this.gameScore);
		this.messageHandler.sendMessage('GameScore', this.getShownScore());
	}

	/** The score that is shown: in a match of Bingo or Iron Man its rounds (storeLiveStats). */
	getShownScore(): number[] {
		return this.storeLiveStats.getMatch()?.score ?? this.gameScore;
	}

	showMinigame(minigame: Minigame | null) {
		const before = this.getShownScore();
		this.storeLiveStats.setMinigame(minigame);
		if (!isEqual(before, this.getShownScore())) this.messageHandler.sendMessage('GameScore', this.getShownScore());
	}

	/** Back to what is played on Slippi: the match is over and somebody plays on, or the host starts a set. */
	hideMatch() {
		if (this.storeLiveStats.getMatch()) this.showMinigame({ ...this.storeLiveStats.getMinigame()!, onStream: false });
	}

	/** Froggi was closed in the middle of a set: flows and Discord know the score before the next game ends. */
	async restoreScore() {
		this.gameScore = (await this.getRecentGames()).at(-1)?.score ?? [0, 0];
	}

	// ── Lists ───────────────────────────────────────────────────────────────────────────────────
	// A stored game has its list's id as match id. One list is on stream (RecentGames). The host's striking set has a list of
	// its own: a ranked match in between or a friendly afterwards begins another one, so it can't change the set.

	private last: Promise<unknown> = Promise.resolve();
	/** One change of the lists after the other: a game that ends and a click of the host at that moment both read a list and
	 *  write it back. Not inside another one, that would wait for itself. */
	oneAtATime<T>(change: () => Promise<T>): Promise<T> {
		const done = this.last.then(async () => {
			const result = await change();
			await this.turnNow();
			return result;
		});
		this.last = done.catch(() => undefined);
		return done;
	}

	/** The list on stream. */
	getRecentGameId(): string {
		return (this.store.get('game.recent.matchId') ?? "") as string;
	}

	/** The list of the host's set: the running one, else the last one. */
	getSetList(): string {
		return (this.store.get('game.setList') ?? "") as string;
	}

	isSetList(): boolean {
		return !!this.getSetList() && this.getSetList() === this.getRecentGameId();
	}

	/** The host's set is the one on stream again. (A set from before sets had their own list keeps the games it has.) */
	toSetList() {
		const id = this.getSetList() || this.getRecentGameId() || `local-${crypto.randomUUID()}`;
		this.store.set('game.recent.matchId', id);
		this.store.set('game.setList', id);
	}

	async showList() {
		const games = await this.getRecentGames();
		this.setGameScore(games.at(-1)?.score);
		this.messageHandler.sendMessage('RecentGames', games);
		return games;
	}

	/**
	 * An empty list is on stream. `matchId` = Slippi's; when a list has it already this is a rematch in the same online match.
	 * `after` = the list before, when the same people play on, or one of them. `crossed` = they are named the other way round now.
	 * `running` = its first game, which is played already: nobody changes sides on stream.
	 * For the host's set it is there at once, whatever goes on.
	 */
	async newList({ matchId = '', keepSides = false, forSet = false, after = '', crossed = false, running }: { matchId?: string; keepSides?: boolean; forSet?: boolean; after?: string; crossed?: boolean; running?: GameStartType } = {}) {
		const taken = !!matchId && (await this.sqliteGame.getGamesById(matchId)).length > 0;
		const id = matchId && !taken ? matchId : `${matchId ? `${matchId}~` : 'local-'}${crypto.randomUUID()}`;
		const then = forSet && after ? this.getSides(after) : undefined;
		const sides = keepSides || running ? this.getSides() : !then ? undefined : crossed ? turned(then) : then;
		this.store.set('game.recent.matchId', id);
		if (forSet) this.store.set('game.setList', id);
		this.setSides(sides);
		this.touch();
		this.setGameScore([0, 0]);
		this.messageHandler.sendMessage('RecentGames', []);
		this.storeLiveStats.setMatchStats(undefined);
		if (running) this.seated(running, sides);
		const settle = async () => {
			const last = (await this.getGames(after)).filter((game) => !game.isMock && !game.isReplay).at(-1);
			const before = this.kept<Seats>('game.before', after) ?? (last && seatsOf(last));
			if (!running) this.keep('game.before', id, before && crossed ? { ...before, sides: turned(before.sides) } : before);
			await this.sqliteGame.deleteLocalGames([id, this.getSetList()]);
		};
		await (forSet ? this.oneAtATime(settle) : settle());
		return id;
	}

	private kept<T>(key: string, list: string): T | undefined {
		return (this.store.get(key) as Record<string, T> | undefined)?.[list];
	}

	/** Something about a list: needed as long as it is on stream, or the set's. */
	private keep(key: string, list: string, value: unknown) {
		const needed = [this.getRecentGameId(), this.getSetList()];
		this.store.set(key, pickBy({ ...(this.store.get(key) as object | undefined), [list]: value }, (it, id) => it && needed.includes(id)));
	}

	private touch() {
		this.store.set('game.recent.at', dateTimeNow().getTime());
	}

	/** Nothing joined or changed the list for hours. */
	isIdle(): boolean {
		const at = this.store.get('game.recent.at') as number | undefined;
		return !!at && dateTimeNow().getTime() - at > IDLE_MS;
	}

	/** Who is Player 1 in the list's running game, or in its next one. A finished game keeps its own (utils/sides.ts). */
	getSides(list = this.getRecentGameId()): SetSides | undefined {
		return this.kept('game.sides', list);
	}

	setSides(sides: SetSides | undefined, list = this.getRecentGameId()) {
		this.keep('game.sides', list, sides);
	}

	/** That game is over already: somebody watches its replay. (By its seed: offline games have nothing else.) */
	async knows({ randomSeed }: GameStartType) {
		const lists = [...new Set([this.getRecentGameId(), this.getSetList()])];
		const games = (await Promise.all(lists.map((list) => this.getGames(list)))).flat();
		return games.some((game) => !game.isMock && !!randomSeed && game.settings?.randomSeed === randomSeed);
	}

	/** A game of the list on stream begins: these people sit like this, also when the host deletes it later. */
	seated(settings: GameStartType, sides: SetSides | null | undefined) {
		this.keep('game.before', this.getRecentGameId(), seatsOf({ settings: settings as Seats['settings'], sides }));
	}

	/** Where these people sat last, in this list or in the one before it. In the host's set also when only one of them plays on. */
	getBefore(settings: GameStartType | null | undefined): Seats | undefined {
		const before = this.kept<Seats>('game.before', this.getRecentGameId());
		const stays = () => (settings?.players ?? []).some((p) => p?.connectCode && before?.settings?.players?.some((q) => q?.connectCode === p.connectCode));
		return before && (samePeople(before.settings, settings) || (this.isSetList() && stays())) ? before : undefined;
	}

	/** Is this game shown the other way round than its two are named? By where the one who plays on sat in the list `after`. */
	isCrossed(settings: GameStartType, after: string, crossed: boolean): boolean {
		const before = this.kept<Seats>('game.before', after);
		if (!before) return crossed;
		return decideSides(settings, [{ ...before, sides: crossed ? turned(before.sides) : before.sides }]).swapped !== !!this.getSides()?.swapped;
	}

	async getGames(list: string): Promise<GameStats[]> {
		return list ? withSides((await this.sqliteGame.getGamesById(list)) ?? []) : [];
	}

	async getRecentGames(): Promise<GameStats[]> {
		return this.getGames(this.getRecentGameId());
	}

	/** A game joins a list: `played` just now, or from a replay of any time. */
	async addMatchGame(newGame: GameStats, played = false, list = this.getRecentGameId()) {
		if (hasGameBombRain(newGame)) return;
		list ||= await this.newList();
		const stored = await this.getGames(list);
		if (newGame.settings) newGame.settings.matchInfo.matchId = list;
		newGame.sides ??= decideSides(newGame.settings, stored, this.getSides(list));
		if (!played) {
			// The time of one added by hand is made up.
			const later = stored.findIndex((game) => !game.isMock && time(game) > time(newGame));
			const games = [...stored];
			games.splice(later < 0 ? stored.length : later, 0, newGame);
			this.stampInOrder(games);
			return this.saveGames(games, list);
		}
		// It is the last one, also when the host added some while it was played.
		newGame.timestamp = new Date(Math.max(time(newGame), ...stored.map((game) => time(game) + 1)));
		const scores = stored.map((g) => JSON.stringify(g.score));
		this.applyGamesScore([...stored, newGame], list);
		// A tiebreaker unscores the tied game before it: save that game's corrected score too.
		const changed = stored.filter((g, i) => JSON.stringify(g.score) !== scores[i]);
		if (changed.length) await this.sqliteGame.updateGameScores(changed);
		this.touch();
		await this.sqliteGame.addGameStats(newGame);
	}

	/** A game the host adds by hand. */
	async insertMockGame(newGame: GameStats, index: number) {
		if (!this.getRecentGameId()) await this.newList();
		const games = await this.getRecentGames();
		const matchInfo = { ...(games.at(-1)?.settings?.matchInfo ?? { tiebreakerNumber: 0, mode: 'local' }), matchId: this.getRecentGameId(), gameNumber: null, bestOf: this.storeLiveStats.getBestOf() };
		// The settings are often a copy of a stored game's. With that game's row ids the two would share one row.
		const settings = JSON.parse(JSON.stringify({ ...newGame.settings, matchInfo }, (key, value) => (key === 'id' ? undefined : value)));
		games.splice(index, 0, { ...newGame, isMock: true, settings, sides: newGame.sides ?? decideSides(settings, games, this.getSides()) });
		this.stampInOrder(games);
		await this.saveGames(games);
	}

	/** Make `games` the list's games (host loaded them from replays): replaces any stored copy. */
	async replaceRecentGames(games: GameStats[]) {
		await this.saveGames(games);
	}

	private async saveGames(games: GameStats[], list = this.getRecentGameId()) {
		this.applyGamesScore(games, list);
		this.touch();
		await this.sqliteGame.replaceGames(list, games);
	}

	/** The list is in order of time. A game keeps its own where that fits, one added by hand gets one next to its neighbour. */
	private stampInOrder(games: GameStats[]) {
		let next = dateTimeNow().getTime();
		for (const game of [...games].reverse()) {
			next = Math.min(game.isMock ? Infinity : time(game), next - 1);
			game.timestamp = new Date(next);
		}
	}

	/** Results, sides or identities of stored games changed: save them and count again. */
	private async updateGames(list: string, games: GameStats[]) {
		if (!games.length) return;
		games.forEach((game, i) => (game.score = getGameScore(games.slice(0, i + 1), games)));
		await this.sqliteGame.updateGamesBatch(games);
		if (list !== this.getRecentGameId()) return;
		this.touch();
		this.setGameScore(games.at(-1)?.score);
		this.messageHandler.sendMessage('RecentGames', games);
	}

	/** Host fixed who is who in stored games. */
	async updateRecentGamePlayers(games: GameStats[]) {
		await this.sqliteGame.updatePlayerKeys(games);
		await this.updateGames(this.getRecentGameId(), games);
	}

	/** Host swap (Edit set): every game of the list on stream and of the set, and the one that is played or comes next. */
	async swapSides(kind: Swap) {
		for (const list of new Set([this.getRecentGameId(), this.getSetList()])) {
			this.setSides(swapped(this.getSides(list), kind), list);
			const before = this.kept<Seats>('game.before', list);
			if (before) this.keep('game.before', list, { ...before, sides: swapped(before.sides, kind) });
			const games = await this.getGames(list);
			for (const game of games) {
				game.sides = swapped(game.sides, kind);
				if (kind === 'sides') game.resultOverride = otherWinner(game.resultOverride); // it names a side as shown
			}
			await this.updateGames(list, games);
		}
		this.touch();
	}

	/** The list whose people sit the other way round. */
	private turning = '';

	/** The people of the host's set sit the other way round (setService): what the host said by name goes with them. */
	turnNamed() {
		const list = this.getSetList();
		this.turning = this.turning === list ? '' : list;
		return this.oneAtATime(async () => undefined);
	}

	/** … before anything else reads that list. */
	async turnNow() {
		const list = this.turning;
		if (!list) return;
		this.turning = '';
		const games = await this.getGames(list);
		if (games.some((game) => game.isMock || game.resultOverride)) await this.updateGames(list, turnNamed(games));
	}

	private applyGamesScore(games: GameStats[], list = this.getRecentGameId()) {
		for (let i = 0; i < games.length; i++) {
			games[i].score = getGameScore(games.slice(0, i + 1), games);
		}
		if (list === this.getRecentGameId()) this.setGameScore(games.at(-1)?.score ?? [0, 0]);
	}

	/** The host changes the list that is on stream now. */
	private edit(change: (games: GameStats[], list: string) => unknown) {
		const list = this.getRecentGameId();
		return this.oneAtATime(async () => change(await this.getGames(list), list));
	}

	private deleteGame(games: GameStats[], list: string, index: number) {
		if (!games[index]) return;
		games.splice(index, 1);
		return this.saveGames(games, list);
	}

	/** Host override of a game's result (winner side or null = doesn't count) with a note; null clears it. */
	private setGameResult(games: GameStats[], list: string, index: number, override: GameStats['resultOverride']) {
		if (!games[index]) return;
		const { ask, quit, was = quit ? 'quit' as const : ask } = games[index].resultOverride ?? {}; // cut short: what Slippi wrote is no result
		const before = () => (was === 'quit' ? quitResult(games[index]) : was ? { winnerSlot: null, note: '', ask: was } : null);
		games[index].resultOverride = override ? { ...override, ...(was && { was }) } : before();
		return this.updateGames(list, games);
	}

	private reorderGame(games: GameStats[], list: string, from: number, to: number) {
		if (from === to || !games[from] || !games[to]) return;
		games.splice(to, 0, ...games.splice(from, 1));
		this.stampInOrder(games);
		return this.saveGames(games, list);
	}

	private initEventListeners() {
		this.clientEmitter.on('SetContinueSetAcrossSessions', (enabled) => this.setContinueSetAcrossSessions(enabled));
		this.clientEmitter.on('RecentGamesDelete', (index) => this.edit((games, list) => this.deleteGame(games, list, index)));
		this.clientEmitter.on('RecentGamesReorder', (from, to) => this.edit((games, list) => this.reorderGame(games, list, from, to)));
		this.clientEmitter.on('RecentGamesSetResult', (index, override) => this.edit((games, list) => this.setGameResult(games, list, index, override)));
	}
}
