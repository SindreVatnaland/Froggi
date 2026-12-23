// https://www.npmjs.com/package/electron-store
import Store from 'electron-store';
import type { GameStats } from '../../../frontend/src/lib/models/types/slippiData';
import { delay, inject, singleton } from 'tsyringe';
import type { ElectronLog } from 'electron-log';
import { MessageHandler } from '../messageHandler';
import {
	getGameScore,
	hasGameBombRain,
} from '../../../frontend/src/lib/utils/gamePredicates';
import { TypedEmitter } from '../../../frontend/src/lib/utils/customEventEmitter';
import { ElectronLiveStatsStore } from './storeLiveStats';
import { SqliteGame } from './../../services/sqlite/sqliteGames';
import { isNil } from 'lodash';
import crypto from 'crypto';
import { dateTimeNow } from '../../utils/functions';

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
		this.messageHandler.sendMessage('GameScore', this.gameScore);
	}

	getRecentGameId(): string {
		return (this.store.get('game.recent.matchId') ?? "") as string;
	}

	async setRecentGameId(matchId: string) {
		const recentGameId = this.getRecentGameId();
		if (recentGameId === matchId) return;
		await this.clearRecentGames();
		this.store.set('game.recent.matchId', matchId);
	}

	async getRecentGames(): Promise<GameStats[]> {
		const recentGameId = this.getRecentGameId();
		if (isNil(recentGameId)) return [];
		const recentGames = await this.sqliteGame.getGamesById(recentGameId);
		if (!recentGames) return [];
		return recentGames
	}

	/** A finished game (or a replay the host adds) joins the set's games. */
	async addMatchGame(newGame: GameStats) {
		if (hasGameBombRain(newGame)) return;
		await this.setRecentGameId(newGame.settings?.matchInfo.matchId ?? '');
		const stored = await this.getRecentGames();
		const time = (game: GameStats) => new Date(game.timestamp ?? 0).getTime();
		const games = [...stored, newGame].sort((a, b) => time(a) - time(b));
		if (games.at(-1) !== newGame) return this.saveGames(games, stored[0].sides); // an earlier one, from a replay
		// The set's first game carries a swap the host made before it was stored.
		if (!stored.length) newGame.sides = this.takePendingSides() ?? newGame.sides;
		const scores = stored.map((g) => JSON.stringify(g.score));
		this.applyGamesScore(games);
		// A tiebreaker unscores the tied game before it: save that game's corrected score too.
		const changed = stored.filter((g, i) => JSON.stringify(g.score) !== scores[i]);
		if (changed.length) await this.sqliteGame.updateGameScores(changed);
		await this.sqliteGame.addGameStats(newGame);
	}

	/** A game the host adds by hand. */
	async insertMockGame(newGame: GameStats, index: number) {
		const games = await this.getRecentGames();
		const sides = games.length ? games[0].sides : this.takePendingSides();
		if (!this.getRecentGameId()) this.store.set('game.recent.matchId', `local-${crypto.randomUUID()}`);
		const matchInfo = games.at(-1)?.settings?.matchInfo ?? { matchId: this.getRecentGameId(), tiebreakerNumber: 0, mode: 'local' };
		const settings = { ...newGame.settings, matchInfo: { ...matchInfo, gameNumber: null, bestOf: this.storeLiveStats.getBestOf() } };
		// The settings are often a copy of a stored game's. With that game's row ids the two would share one row.
		const ownRows = JSON.parse(JSON.stringify(settings, (key, value) => (key === 'id' ? undefined : value)));
		games.splice(index, 0, { ...newGame, isMock: true, settings: ownRows });
		this.stampInOrder(games);
		await this.saveGames(games, sides);
	}

	/** Make `games` the set's games (host loaded them from replays): replaces any stored copy. */
	async replaceRecentGames(games: GameStats[]) {
		await this.setRecentGameId(games[0]?.settings?.matchInfo.matchId ?? '');
		await this.saveGames(games, games[0]?.sides);
	}

	/** The host changed the list. A swap of the sides is kept on the set's first game, whichever that is now. */
	private async saveGames(games: GameStats[], sides: GameStats['sides'] | undefined) {
		games.forEach((game, i) => (game.sides = i ? null : (sides ?? null)));
		this.pendingSides = games.length ? null : (sides ?? null);
		this.applyGamesScore(games);
		await this.sqliteGame.replaceGames(this.getRecentGameId(), games);
	}

	/** The list is in order of time. All of it in the past: the next game that is played comes last. */
	private stampInOrder(games: GameStats[]) {
		const now = dateTimeNow().getTime();
		games.forEach((game, i) => (game.timestamp = new Date(now - (games.length - i) * 1000)));
	}

	/** Host fixed who is who in stored games: save the identities and recount the score. */
	async updateRecentGamePlayers(games: GameStats[]) {
		await this.sqliteGame.updatePlayerKeys(games);
		this.applyGamesScore(games);
		await this.sqliteGame.updateGamesBatch(games);
	}

	/** A swap made before the set's first game was stored. */
	private pendingSides: GameStats['sides'] = null;

	getPendingSides() {
		return this.pendingSides;
	}

	private takePendingSides() {
		const sides = this.pendingSides;
		this.pendingSides = null;
		return sides;
	}

	/**
	 * Host swap (Fix set…): store it on the set's first game, flip results set by hand (they name the side
	 * as shown) and re-score: RecentGames goes out, so the score and the striking set follow.
	 * Returns false without a stored game (nothing decides the sides yet).
	 */
	async swapSides(kind: 'sides' | 'team1' | 'team2'): Promise<boolean> {
		const games = await this.getRecentGames();
		const first = games.find((g) => g?.settings?.players?.length) as (GameStats & { id?: number }) | undefined;
		const current = first?.id ? first.sides : this.pendingSides;
		const order: [boolean, boolean] = [...(current?.teamOrder ?? [false, false])] as [boolean, boolean];
		let swapped = !!current?.swapped;
		if (kind === 'sides') {
			swapped = !swapped;
			order.reverse(); // the within-team swaps travel with their team
			for (const g of games) {
				const w = g.resultOverride?.winnerSlot;
				if (g.resultOverride && (w === 0 || w === 1)) g.resultOverride = { ...g.resultOverride, winnerSlot: w === 0 ? 1 : 0 };
			}
		} else {
			const t = kind === 'team1' ? 0 : 1;
			order[t] = !order[t];
		}
		if (!first?.id) {
			// No stored game yet: the set's first game gets it when it is stored.
			this.pendingSides = { swapped, teamOrder: order };
			return false;
		}
		first.sides = { swapped, teamOrder: order };
		await this.sqliteGame.setGameSides(first.id, first.sides);
		this.applyGamesScore(games);
		await this.sqliteGame.updateGamesBatch(games);
		return true;
	}

	/** `keepSides`: the host already swapped the sides for the set that begins. */
	async clearRecentGames(keepSides = false) {
		if (!keepSides) this.pendingSides = null;
		await this.sqliteGame.deleteLocalGameStats();
		this.setGameScore([0, 0]);
		this.messageHandler.sendMessage('RecentGames', []);
	}

	/** The host starts a set: what was played before doesn't count, also earlier in the same online match. */
	async startOver() {
		await this.clearRecentGames();
		await this.saveGames([], null);
	}

	private applyGamesScore(games: GameStats[]) {
		for (let i = 0; i < games.length; i++) {
			games[i].score = getGameScore(games.slice(0, i + 1), games);
		}
		this.setGameScore(games.at(-1)?.score ?? [0, 0]);
		return games;
	}

	private async deleteRecentGame(gameIndex: number) {
		const games = await this.getRecentGames();
		if (!games[gameIndex]) return;
		const { sides } = games[0];
		games.splice(gameIndex, 1);
		await this.saveGames(games, sides);
	}

	/** Host override of game i's result (winner side or null = doesn't count) with a note; null clears it. */
	private async setGameResult(gameIndex: number, override: GameStats['resultOverride']) {
		const games = await this.getRecentGames();
		const game = games[gameIndex];
		if (!game) return;
		game.resultOverride = override ?? null;
		this.applyGamesScore(games);
		await this.sqliteGame.updateGamesBatch(games);
	}

	private async reorderRecentGame(fromIndex: number, toIndex: number) {
		const games = await this.getRecentGames();
		if (fromIndex === toIndex || !games[fromIndex] || !games[toIndex]) return;
		const { sides } = games[0];
		games.splice(toIndex, 0, ...games.splice(fromIndex, 1));
		this.stampInOrder(games);
		await this.saveGames(games, sides);
	}

	private initEventListeners() {
		this.clientEmitter.on('SetContinueSetAcrossSessions', (enabled) => this.setContinueSetAcrossSessions(enabled));
		this.clientEmitter.on('RecentGamesDelete', this.deleteRecentGame.bind(this));
		this.clientEmitter.on('RecentGamesReset', () => this.startOver());
		this.clientEmitter.on('RecentGamesMock', this.insertMockGame.bind(this));
		this.clientEmitter.on('RecentGamesReorder', this.reorderRecentGame.bind(this));
		this.clientEmitter.on('RecentGamesSetResult', this.setGameResult.bind(this));
	}
}
