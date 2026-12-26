import 'reflect-metadata';
import fs from 'fs';
import path from 'path';
import { container } from 'tsyringe';

jest.mock('electron', () => ({ app: { getPath: () => '', getVersion: () => '1.0.0' }, dialog: {} }));
jest.mock('electron-store', () => class { get = () => undefined; set = () => {}; delete = () => {}; });
/* eslint-disable @typescript-eslint/no-require-imports */
const { MessageHandler } = require('../../electron/services/messageHandler') as typeof import('../../electron/services/messageHandler');
const { ElectronLiveStatsStore } = require('../../electron/services/store/storeLiveStats') as typeof import('../../electron/services/store/storeLiveStats');
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : () => undefined) });

/** The part of Froggi that tells a page everything, with nothing behind it but what is given here. */
const handler = (has: object) => Object.assign(Object.create(new Proxy(MessageHandler.prototype, { get: (all, key) => (key in all ? all[key as never] : none) })), {
	storeGames: { getRecentGames: async () => [], getShownScore: () => [0, 0], getContinueSetAcrossSessions: () => false },
	storeOverlay: { getOverlays: async () => ({}) },
	storeLiveStats: new ElectronLiveStatsStore(none, none, { sendMessage: () => undefined } as never),
	overlaysLoading: null,
	...has,
});
beforeEach(() => void jest.spyOn(container, 'resolve').mockReturnValue(none));

it('a page that opens now gets all that the others show of a game, also after its end', async () => {
	const sent: Record<string, unknown> = {};
	const pages = handler({ sendInitMessage: (_page: string, topic: string, value: unknown) => (sent[topic] = value) }), store = pages.storeLiveStats;
	store.setGameFrame({ frame: 100 } as never);
	store.setMatchStats({ games: 2 } as never);
	store.deleteGameFrame(); // the game is over: open pages still show its last moment
	await pages['initData']('a page');
	expect(sent).toMatchObject({ GameFrame: { frame: 100 }, CurrentMatch: { games: 2 } });
	// All that a game shows, by the list of what a preview of another game keeps out.
	const topics = /FROZEN_TOPICS = new Set<string>\(\[(.*?)\]/.exec(fs.readFileSync(path.join(process.cwd(), 'frontend/src/lib/utils/initEventListener.svelte'), 'utf8'))![1].match(/\w+/g)!;
	expect(topics.filter((topic) => !(topic in sent))).toEqual([]);
	expect(Object.keys(sent)).toContain('IronManCurrentChar');
});

it('a phone that deletes a game hears last what is true now: it gets everything again while that is saved', async () => {
	const last: Record<string, unknown> = {}, tell = (topic: string, value: unknown) => (last[topic] = value);
	const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
	let score = [1, 1], games = [{ score: [1, 0] }, { score: [1, 1] }];
	const pages = handler({
		storeGames: { getRecentGames: async () => { const read = games; await wait(5); return read; }, getShownScore: () => score, getContinueSetAcrossSessions: () => false },
		storeOverlay: { getOverlays: async () => { await wait(40); return {}; } },
		sendInitMessage: (_page: string, topic: string, value: unknown) => tell(topic, value),
	});
	const everything = pages['initData']('a phone');
	tell('GameScore', (score = [1, 0])); // the score is told first …
	await wait(20);
	tell('RecentGames', (games = [games[0]])); // … the list when it is saved
	await everything;
	expect(last).toMatchObject({ GameScore: [1, 0], RecentGames: [{ score: [1, 0] }] });
});
