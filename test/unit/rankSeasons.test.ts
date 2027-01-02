import 'reflect-metadata';
import axios from 'axios';
import fs from 'fs';
import { Api } from '../../electron/services/api';
import { ElectronSessionStore } from '../../electron/services/store/storeSession';
import { ElectronCurrentPlayerStore } from '../../electron/services/store/storeCurrentPlayer';
import { rankLine } from '../../electron/utils/discordStatus';
import { getPlayerRank, isNewSeason, pastSeasons, ratingHistory, ratingOf } from '../../frontend/src/lib/utils/playerRankHelper';
import type { RankedNetplayProfile } from '../../frontend/src/lib/models/types/slippiData';
import type { RankChangeDiff } from '../../frontend/src/lib/models/types/webhook';

const log = { info() {}, warn() {}, error() {}, debug() {}, verbose() {} } as never;
/** Slippi's answer about somebody: this season and the ones before (Slippi's own form, 2026-12). */
const season = (name: string, startedAt: string, ratingOrdinal: number, wins: number, losses: number, status = 'COMPLETED') =>
	({ ratingMu: 38.5, ratingSigma: 5.9, ratingOrdinal, ratingUpdateCount: wins + losses, wins, losses, season: { id: name, name, startedAt, endedAt: null, status } });
const BETA = season('Beta Season', '2022-12-12T17:09:03.62Z', 1617.51, 7, 1), ONE = season('Season 1', '2023-07-11T20:20:52.73Z', 1702.4, 60, 40);
const answer = (ratingOrdinal: number, wins: number, losses: number, history: object[]) => ({ data: { data: { getUser: {
	displayName: 'Nova', fbUid: 'x', rankedNetplayProfileHistory: history,
	rankedNetplayProfile: { ratingOrdinal, ratingMu: 25, ratingSigma: 25 / 3, ratingUpdateCount: wins + losses, wins, losses, dailyGlobalPlacement: null, dailyRegionalPlacement: null, continent: 'EUROPE', characters: [] },
} } } });
const asked = async (...said: Parameters<typeof answer>): Promise<RankedNetplayProfile> => {
	jest.spyOn(axios, 'post').mockResolvedValue(answer(...said));
	return (await new Api(log).getPlayerRankStats('NOVA#1'))!;
};
afterEach(() => void jest.restoreAllMocks());

describe('a rank, as Slippi gives it', () => {
	it('from five sets of the season on, by the limits of its launcher', () => {
		const rank = (rating: number, sets = 5, global?: number) => getPlayerRank(rating, null, global, sets);
		expect([rank(1617, 0), rank(1617, 4), rank(1617, 5), getPlayerRank(1617, 0, 0, undefined)]).toEqual(['UNRANKED', 'UNRANKED', 'GOLD 2', 'UNRANKED']);
		expect([-20, 765.42, 765.43, 1054.86, 1054.87, 1548.06, 1548.07, 1843, 2191.74, 2191.75, 2275, 2350].map((rating) => rank(rating)))
			.toEqual(['BRONZE 1', 'BRONZE 1', 'BRONZE 2', 'BRONZE 3', 'SILVER 1', 'GOLD 1', 'GOLD 2', 'PLATINUM 2', 'DIAMOND 3', 'MASTER 1', 'MASTER 2', 'MASTER 3']);
		expect([rank(2191.75, 5, 250), rank(2400, 30, 1), rank(2191.74, 5, 250)]).toEqual(['GRANDMASTER', 'GRANDMASTER', 'DIAMOND 3']);
	});

	// One player's text said "Unranked" and the other's "UNRANKED", side by side.
	it('an overlay writes it as Slippi does, also the sample and when nothing is known of a player', () => {
		for (const who of ['CurrentPlayer', 'Player1', 'Player2']) {
			const code = fs.readFileSync(`frontend/src/lib/components/obs/overlays/elementRender/Slippi/${who}SlippiRank.svelte`, 'utf8');
			const [sample, none] = code.slice(code.indexOf(`${who}RankText`)).split('</TextElement>')[0].match(/(?<=[`'])[A-Za-z]+[ \w]*(?=[`'])/g)!;
			expect([who, /^(GOLD|SILVER) \d$/.test(sample), none]).toEqual([who, true, getPlayerRank(0, null, null, 0)]);
		}
	});

	it('goes by the whole number, also for a player in the game: 1842.96 is shown as 1843.0 and isn\'t there yet', async () => {
		jest.spyOn(axios, 'post').mockResolvedValue(answer(1842.96, 60, 40, []));
		const { rank } = (await new Api(log).getPlayerWithRankStats({ connectCode: 'KITE#2' } as never))!;
		expect([rank?.current?.rank, rank?.current?.rating, (await asked(765.43, 60, 40, [])).rank]).toEqual(['PLATINUM 1', 1843, 'BRONZE 2']);
	});

	it('nobody has one, or a rating, before the first set of a season', async () => {
		const now = await asked(1100, 0, 0, [BETA]);
		expect([now.rank, now.rating, ratingOf(now), rankLine(now)]).toEqual(['UNRANKED', 1100, undefined, undefined]);
		const later = await asked(1702.44, 4, 2, [BETA]);
		expect([later.rank, ratingOf(later), later.winsPercent, later.lossesPercent, rankLine(later)]).toEqual(['GOLD 3', 1702.4, 66.7, 33.3, 'Gold 3, 1702']);
	});
});

describe('one season after the other', () => {
	it('they are in order, without empty ones and the one that runs, which comes last with its rating of now', async () => {
		const now = await asked(1350, 3, 2, [season('Season 3', '2025-01-01', 1350, 3, 2, 'ACTIVE'), season('Season 2', '2024-06-01', 1100, 0, 0), ONE, BETA]);
		expect(pastSeasons(now).map((s) => s.season?.name)).toEqual(['Beta Season', 'Season 1']);
		expect([ratingHistory(now), ratingHistory({ ...now, totalSets: 0 }), ratingHistory(undefined)]).toEqual([[1617.51, 1702.4, 1350], [1617.51, 1702.4], []]);
	});

	it('a new one is known by fewer sets, or by one more that is over', async () => {
		const [before, started, played, more] = [await asked(1702.4, 60, 40, [BETA]), await asked(1100, 0, 0, [BETA, ONE]), await asked(1290, 1, 0, [BETA, ONE]), await asked(1700, 70, 40, [BETA, ONE])];
		expect([isNewSeason(before, started), isNewSeason(before, played), isNewSeason(before, more), isNewSeason(started, played), isNewSeason(before, before), isNewSeason(undefined, played)])
			.toEqual([true, true, true, false, false, false]);
		// Slippi lists the one that ended, and its numbers are still there · a made-up rank · stored before Froggi asked for the seasons
		const listed = await asked(1702.4, 60, 40, [BETA, ONE]), next = await asked(1720, 61, 40, [BETA]);
		expect([isNewSeason(before, listed), isNewSeason({ ...next, isMock: true }, before), isNewSeason(before, { ...started, isMock: true }), isNewSeason({ ...before, seasons: undefined as never }, next)]).toEqual([false, false, false, false]);
	});

	it('the first set of a new one is found, and not before it was counted', async () => {
		const before = await asked(1702.4, 60, 40, [BETA]), api = new Api(log);
		const after = async (...said: Parameters<typeof answer>) => { jest.spyOn(axios, 'post').mockResolvedValue(answer(...said)); return (await api.getNewRankWithBackoff(before, 'NOVA#1', 1, 0)).totalSets; };
		expect([await after(1290, 1, 0, [BETA, ONE]), await after(1100, 0, 0, [BETA, ONE]), await after(1702.4, 60, 40, [BETA]), await after(1720, 61, 40, [BETA])]).toEqual([1, 100, 100, 101]);
	});

	/** The two stores with a player in the place of the database. */
	const stores = (stored: RankedNetplayProfile) => {
		const kept: Record<string, never> = {}, told: [string, unknown][] = [], player = { connectCode: 'NOVA#1', displayName: 'Nova', rank: { current: stored, new: stored } };
		const store = { get: (key: string) => kept[key], set: (key: string, value: unknown) => void (kept[key] = structuredClone(value) as never), onDidChange: () => () => {} } as never;
		const settings = { getCurrentPlayerConnectCode: () => 'NOVA#1' } as never, messages = { sendMessage: (...said: [string, unknown]) => void told.push(structuredClone(said)) } as never;
		const database = {
			getCurrentPlayer: async () => structuredClone(player),
			addOrUpdateCurrentPlayerCurrentRankStats: async (rank: RankedNetplayProfile) => { player.rank = { current: rank, new: rank }; return structuredClone(player); },
			addOrUpdateCurrentPlayerNewRankStats: async (rank: RankedNetplayProfile) => { player.rank.new = rank; return structuredClone(player); },
		} as never;
		const players = { getCurrentPlayers: () => undefined, setCurrentPlayerRankStats() {} } as never;
		const me: ElectronCurrentPlayerStore = new ElectronCurrentPlayerStore(log, store, { updateSessionStats: (rank: RankedNetplayProfile) => session.updateSessionStats(rank) } as never, settings, messages, database, players);
		const session = new ElectronSessionStore(log, store, messages, me, settings);
		const difference = async () => { const now = (await session.getSessionStats())!; return [now.currentRankStats!.rating - now.startRankStats!.rating, now.currentRankStats!.wins - now.startRankStats!.wins, now.currentRankStats!.losses - now.startRankStats!.losses]; };
		return { me, told, difference, sixHoursLater: () => { (kept['player.NOVA#1.session'] as { latestUpdate: Date }).latestUpdate = new Date(Date.now() - 7 * 3600_000); } };
	};

	it('a session starts with what Slippi says now, and anew with a season', async () => {
		const [before, more, started, won] = [await asked(1700, 60, 40, [BETA]), await asked(1720, 61, 40, [BETA]), await asked(1100, 0, 0, [BETA, ONE]), await asked(1290, 1, 0, [BETA, ONE])];
		const s = stores(before);
		await s.me.setCurrentPlayerCurrentRankStats(before);
		await s.me.setCurrentPlayerCurrentRankStats(more);
		expect(await s.difference()).toEqual([20, 1, 0]);
		s.sixHoursLater(); // the next day a new season has begun: nothing is lost
		await s.me.setCurrentPlayerCurrentRankStats(started);
		expect(await s.difference()).toEqual([0, 0, 0]);
		await s.me.setCurrentPlayerCurrentRankStats(won);
		expect(await s.difference()).toEqual([190, 1, 0]);
		const night = stores(before); // it begins in the middle of a session
		await night.me.setCurrentPlayerCurrentRankStats(before);
		await night.me.setCurrentPlayerCurrentRankStats(started);
		expect(await night.difference()).toEqual([0, 0, 0]);
	});

	it('"Run replay" in the editor ends with a made-up rank: the session goes on afterwards', async () => {
		const [before, more] = [await asked(1700, 60, 40, [BETA]), await asked(1720, 61, 40, [BETA])], s = stores(before);
		for (const rank of [before, more, { ...more, rating: 1900, wins: 62, totalSets: 102, isMock: true }, more]) await s.me.setCurrentPlayerCurrentRankStats(rank);
		expect(await s.difference()).toEqual([20, 1, 0]);
	});

	it('the first set of a new season is a change from its start, not from the season before', async () => {
		jest.useFakeTimers();
		const [before, won] = [await asked(1702.4, 60, 40, [BETA]), await asked(1290, 1, 0, [BETA, ONE])];
		const s = stores(before);
		await s.me.setCurrentPlayerNewRankStats(won);
		const { diff } = s.told.find(([what]) => what === 'RankChange')![1] as RankChangeDiff;
		expect(diff).toEqual({ rating: 190, wins: 1, losses: 0, rankChanged: false });
		await jest.advanceTimersByTimeAsync(3000); // the new rank becomes the one of now: the set is in the session too
		expect(await s.difference()).toEqual([190, 1, 0]);
		jest.useRealTimers();
	});
});
