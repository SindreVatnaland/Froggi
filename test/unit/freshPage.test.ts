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

it('a page that opens now gets all that the others show of a game, also after its end', async () => {
	const sent: Record<string, unknown> = {};
	const store = new ElectronLiveStatsStore(none, none, { sendMessage: () => undefined } as never);
	const pages = Object.assign(Object.create(new Proxy(MessageHandler.prototype, { get: (all, key) => (key in all ? all[key as never] : none) })), {
		storeLiveStats: store,
		storeGames: { getRecentGames: async () => [], getGameScore: () => [0, 0], getContinueSetAcrossSessions: () => false },
		storeOverlay: { getOverlays: async () => ({}) },
		overlaysLoading: null,
		sendInitMessage: (_page: string, topic: string, value: unknown) => (sent[topic] = value),
	});
	jest.spyOn(container, 'resolve').mockReturnValue(none);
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
