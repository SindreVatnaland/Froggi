import 'reflect-metadata';
import { EventEmitter } from 'events';
import { ElectronLiveStatsStore } from '../../electron/services/store/storeLiveStats';
import { WebhookService } from '../../electron/services/webhookService';

/** The real store and the real webhooks on one line, as in the app. */
const setup = () => {
	const log = { info: jest.fn(), warn: jest.fn(), error: jest.fn(), debug: jest.fn() }, local = new EventEmitter(), events: string[] = [], sent: string[] = [];
	const handler = { sendMessage: (topic: string, ...payload: unknown[]) => { sent.push(topic); local.emit(topic, ...payload); } };
	new WebhookService(log as never, local as never, new EventEmitter() as never, { getEnabled: () => false } as never, { getCurrentPlayers: () => [] } as never, {} as never, handler as never);
	local.on('GameEvent', (event: string) => events.push(event));
	return { store: new ElectronLiveStatsStore(log as never, new EventEmitter() as never, handler as never), sent, events };
};
const game = { gameStartId: 'one', stageId: 31, players: [{ playerIndex: 0 }, { playerIndex: 1 }], matchInfo: { mode: 'local', matchId: null, gameNumber: 1 } } as never;

describe('The best of', () => {
	it('is 3 until somebody says otherwise, and only a change is told', () => {
		const { store, sent } = setup();
		store.setBestOf(3);
		expect([store.getBestOf(), sent]).toEqual([3, []]);
		store.setBestOf(5);
		expect([store.getBestOf(), sent]).toEqual([5, ['GameSettings']]);
	});

	it('chosen before the first game: no game starts, and the first game keeps it', () => {
		const { store, events } = setup();
		store.setBestOf(5);
		expect(events).toEqual([]);
		store.setGameSettings(game);
		expect([store.getBestOf(), events]).toEqual([5, ['GameStart']]);
	});
});
