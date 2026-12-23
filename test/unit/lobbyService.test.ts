import 'reflect-metadata';
import { EventEmitter } from 'events';
import { LobbyService } from '../../electron/services/lobbyService';

process.env.DISCORD_PUBLIC_GAME_WEBHOOK = 'https://discord.invalid/hook'; // never the real one: a post there is seen by everybody

const setup = () => {
	const local = new EventEmitter(), client = new EventEmitter(), log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
	const direct: { state: { role: string; code: string; status: string } | null; isPublic: boolean } = { state: { role: 'host', code: 'F7KQ2', status: 'waiting' }, isPublic: false };
	const calls: string[] = [];
	/** Discord answers a little later, as in real life. */
	global.fetch = jest.fn(async (url: string, init: { method: string }) => {
		calls.push(`${init.method} ${url.split('/hook')[1]}`);
		await new Promise((done) => setTimeout(done, 20));
		return { ok: true, status: 200, json: async () => ({ id: '42' }) };
	}) as unknown as typeof fetch;
	const lobby = new LobbyService(log as never, { getVersion: () => '2.0.0' } as never, local as never, client as never, direct as never);
	return { lobby, local, client, direct, calls };
};

describe('Public game', () => {
	it('Froggi closes right after the post went out: the post is gone too', async () => {
		const { lobby, client, direct, calls } = setup();
		client.emit('SetLobbyPublic', true);
		expect(direct.isPublic).toBe(true);
		await lobby.takeDown();
		expect(calls).toEqual(['POST ?wait=true', 'DELETE /messages/42']);
		expect(direct.isPublic).toBe(false);
	});

	it('says when the place is taken, and is gone when the game starts', async () => {
		const { lobby, local, client, direct, calls } = setup();
		client.emit('SetLobbyPublic', true);
		direct.state = { ...direct.state!, status: 'connected' };
		local.emit('DirectState', direct.state);
		local.emit('BingoState', { session: {} });
		await lobby.takeDown();
		expect(calls).toEqual(['POST ?wait=true', 'PATCH /messages/42', 'DELETE /messages/42']);
	});

	it('nothing goes out without a game of my own, or when it was never public', async () => {
		const { lobby, client, direct, calls } = setup();
		await lobby.takeDown();
		direct.state = { role: 'guest', code: 'F7KQ2', status: 'connected' };
		client.emit('SetLobbyPublic', true);
		await lobby.takeDown();
		expect(calls).toEqual([]);
	});
});
