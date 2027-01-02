import type { ElectronLog } from 'electron-log';
import type Store from 'electron-store';
import { app } from 'electron';
import { debounce, has, isEqual, pick } from 'lodash';
import { delay, inject, singleton } from 'tsyringe';
import { NotificationType } from '../../frontend/src/lib/models/enum';
import type { TypedEmitter } from '../../frontend/src/lib/utils/customEventEmitter';
import type { CurrentPlayer, GameStats } from '../../frontend/src/lib/models/types/slippiData';
import { NOBODY, type FlowMe } from '../../frontend/src/lib/utils/flowState';
import { getWinnerIndex } from '../../frontend/src/lib/utils/gamePredicates';
import { PEAK_KEY, sharedKey, type SharedValue, type SharedValues } from '../../frontend/src/lib/utils/sharedValues';
import { scopedLog } from '../utils/logger';
import { HistoryService } from './history/historyService';
import { MessageHandler } from './messageHandler';
import { ElectronSettingsStore } from './store/storeSettings';
import { pastSeasons, ratingOf, SETS_FOR_A_RANK } from '../../frontend/src/lib/utils/playerRankHelper';

const STORE_KEY = 'sharedValues';
const MOST_VALUES = 200;
const LONGEST_TEXT = 1000;

/** Games won and lost today, and won in a row. A tie or a warm-up has no winner and doesn't count. `run` = how many were lost up to
 *  a game: the wins behind the same one are a streak. */
export const MY_NUMBERS = `WITH played AS (
	SELECT won, date(started_at, 'localtime') = date('now', 'localtime') AS today, sum(1 - won) OVER (ORDER BY started_at) AS run FROM my_games WHERE won IS NOT NULL
), streaks AS (SELECT run, sum(won) AS wins FROM played GROUP BY run)
SELECT (SELECT total(won) FROM played WHERE today) AS won, (SELECT total(1 - won) FROM played WHERE today) AS lost,
	(SELECT wins FROM streaks ORDER BY run DESC LIMIT 1) AS streak, (SELECT max(wins) FROM streaks) AS best`;

const today = (won: number, lost: number) => ({ winsToday: won, lossesToday: lost, winRateToday: won + lost ? Math.round((100 * won) / (won + lost)) : null });

/**
 * The values every flow and every overlay can use (utils/sharedValues.ts, Stream → Automation → Values): the person's own, and the
 * ready-made ones that Froggi keeps up to date. Everybody who has the link of an overlay gets them, so there is no place here for a password.
 */
@singleton()
export class SharedValuesService {
	own: Record<string, SharedValue>;
	me: FlowMe;
	/** The highest rating, by connect code. */
	private peaks: Record<string, number>;
	private player?: CurrentPlayer;

	constructor(
		@inject('ElectronLog') private log: ElectronLog,
		@inject('ElectronStore') private store: Store,
		@inject('LocalEmitter') localEmitter: TypedEmitter,
		@inject('ClientEmitter') clientEmitter: TypedEmitter,
		@inject(delay(() => MessageHandler)) private messageHandler: MessageHandler,
		@inject(delay(() => ElectronSettingsStore)) private storeSettings: ElectronSettingsStore,
		@inject(delay(() => HistoryService)) private history: HistoryService,
	) {
		this.log = scopedLog(this.log, 'Values');
		const saved = this.store.get(STORE_KEY) as { own?: Record<string, SharedValue>; peaks?: Record<string, number> } | undefined;
		this.own = saved?.own ?? {};
		this.peaks = saved?.peaks ?? {};
		this.me = { ...NOBODY, peakRating: this.peaks[this.code()] ?? null };
		clientEmitter.on('SharedValueSet', (key, value) => {
			const saved = this.set(key, value);
			if ('problem' in saved) this.messageHandler.sendMessage('Notification', saved.problem, NotificationType.Warning);
		});
		clientEmitter.on('SharedValueDelete', (key) => this.remove(key));
		localEmitter.on('CurrentPlayer', (player) => player && this.rate(player));
		localEmitter.on('HistoryStatus', () => void this.count());
		localEmitter.on('GameSettings', (settings) => (this.game = settings?.gameStartId));
		localEmitter.on('PostGameStats', (game) => game && this.played(game)); // before the flows hear of it (main.ts)
		setInterval(() => void this.count(), 60_000).unref?.(); // a new day has begun
		app.on('will-quit', () => this.save.flush());
	}

	current(): SharedValues {
		return { me: this.me, own: this.own };
	}

	/** Saves a value (null = empty, its name stays). Returns the name it has, or what is wrong. */
	set(key: string, value: SharedValue): { name: string } | { problem: string } {
		const isNumber = typeof value === 'number' && Number.isFinite(value);
		if (key === PEAK_KEY) return this.correctPeak(isNumber ? value : null);
		const name = this.nameOf(key);
		if (!name) return { problem: 'It needs a name with letters or numbers' };
		if (!has(this.own, name) && Object.keys(this.own).length >= MOST_VALUES) return { problem: `There is room for ${MOST_VALUES} values` };
		this.own = { ...this.own, [name]: isNumber ? value : typeof value === 'string' ? value.slice(0, LONGEST_TEXT) || null : null };
		this.changed();
		return { name };
	}

	/** Whether it was there. */
	remove(key: string): boolean {
		const name = this.nameOf(key);
		if (!has(this.own, name)) return false;
		this.own = Object.fromEntries(Object.entries(this.own).filter(([other]) => other !== name));
		this.changed();
		return true;
	}

	/** "goal" is the "Goal" that is there already. */
	private nameOf(key: string): string {
		const name = sharedKey(String(key)).slice('shared.'.length);
		return Object.keys(this.own).find((other) => other.toLowerCase() === name.toLowerCase()) ?? name;
	}

	/** The real peak may be older than Froggi. Never under the rating of now; null = as Froggi knows it. */
	private correctPeak(rating: number | null): { name: string } | { problem: string } {
		if (rating !== null && !(rating > 0 && rating < 10_000)) return { problem: 'A rating is a number like 1650' };
		if (rating === null) delete this.peaks[this.code()];
		else this.peaks[this.code()] = Math.max(rating, (this.me.rank && this.me.rating) || 0);
		if (this.player) this.rate(this.player);
		else this.know({ peakRating: rating });
		this.save();
		return { name: 'My peak rating' };
	}

	/** What Slippi says, for this season. The peak is over all of them, and only of ratings that came with a rank. */
	private rate(player: CurrentPlayer) {
		const now = player.rank?.new ?? player.rank?.current;
		if (!now && this.player && this.player.connectCode !== player.connectCode) {
			this.player = undefined; // another account, and Slippi doesn't answer: the numbers before are somebody else's
			this.know({ rating: null, rank: null, peakRating: this.peaks[player.connectCode] ?? null });
		}
		if (!now || now.isMock) return; // the editor's "Run replay" ends with a made-up rank
		this.player = player;
		const rating = ratingOf(now) ?? null, isRanked = now.totalSets >= SETS_FOR_A_RANK;
		// Seen for the first time: the best of the seasons Slippi remembers.
		const before = this.peaks[now.connectCode] ?? Math.max(0, ...pastSeasons(now).filter((s) => s.wins + s.losses >= SETS_FOR_A_RANK).map((s) => s.ratingOrdinal || 0));
		const peak = Math.round(Math.max(before, isRanked ? now.rating : 0) * 10) / 10;
		if (peak && peak !== this.peaks[now.connectCode] && !now.isPredicted) {
			this.peaks[now.connectCode] = peak;
			this.save();
		}
		this.know({ rating, rank: isRanked && now.rank ? now.rank[0] + now.rank.slice(1).toLowerCase() : null, peakRating: peak || null });
	}

	private counted = '';
	/** What the game history says: asked again when a game came in, somebody else is signed in or a new day has begun. */
	private async count() {
		const { state, games, me, importOnGameEnd } = this.history.getStatus();
		const now = [games, me, importOnGameEnd, new Date().toDateString()].join();
		if (state !== 'idle' || now === this.counted) return; // an import of thousands of games: at its end
		this.counted = now;
		// Nobody is signed in, or the history hasn't said yet who it is: then the rating stays.
		if (!me) return this.know({ ...NOBODY, ...(this.code() && pick(this.me, 'rating', 'rank', 'peakRating')) });
		try {
			const [{ won, lost, streak, best }] = (await this.history.query(MY_NUMBERS, 1)).rows as Record<string, number | null>[];
			// Games that aren't added by themselves are missing: better no number than a wrong one.
			this.know(importOnGameEnd
				? { ...today(won ?? 0, lost ?? 0), winStreak: streak, bestWinStreak: best }
				: { winsToday: null, lossesToday: null, winRateToday: null, winStreak: null, bestWinStreak: best });
		} catch (err) {
			this.counted = '';
			this.log.warn('Could not count the games', err);
		}
	}

	/** The game that was started last in this run, and the last one that counted. */
	private game?: string;
	private lastPlayed?: string;
	/** A game counts the moment it ends, by the rules of the history: "Game ends" reaches the flows seconds before its replay is read.
	 *  Then the history's own numbers take over. Not a set loaded from old replays, which ends without a start. */
	private played(game: GameStats) {
		const { winsToday, lossesToday, winStreak, bestWinStreak } = this.me;
		const players = (game.settings?.players ?? []).filter((p) => !!p), code = this.code().toUpperCase();
		const me = code ? players.find((p) => p.connectCode?.toUpperCase() === code) : undefined;
		if (winsToday === null || lossesToday === null || !me || !this.game || this.game === this.lastPlayed) return;
		if (players.length !== 2 || game.settings!.isTeams || game.settings!.isSimulated || game.isReplay) return;
		const winner = getWinnerIndex(game);
		if (winner === undefined) return;
		this.lastPlayed = this.game;
		const didWin = winner === me.playerIndex, streak = didWin ? (winStreak ?? 0) + 1 : 0;
		this.know({ ...today(winsToday + Number(didWin), lossesToday + Number(!didWin)), winStreak: streak, bestWinStreak: Math.max(streak, bestWinStreak ?? 0) });
	}

	private code = () => this.storeSettings.getCurrentPlayerConnectCode() ?? '';

	private know(numbers: Partial<FlowMe>) {
		const me = { ...this.me, ...numbers };
		if (isEqual(me, this.me)) return;
		this.me = me;
		this.send();
	}

	private changed() {
		this.save();
		this.send();
	}

	private send() {
		this.messageHandler.sendMessage('SharedValues', this.current());
	}

	/** A flow can change one with every hit: the file is written once they rest for a moment. */
	private save = debounce(() => this.store.set(STORE_KEY, { own: this.own, peaks: this.peaks }), 1000, { maxWait: 10_000 });
}
