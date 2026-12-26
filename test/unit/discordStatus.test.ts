import 'reflect-metadata';
import { EventEmitter } from 'events';
import { DiscordRpc } from '../../electron/services/discord';

describe('Discord status', () => {
	it('the switch in Settings takes it away at once, keeps it away, and brings it back', () => {
		jest.useFakeTimers();
		const local = new EventEmitter(), log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
		let on = true;
		const none = {} as never;
		let score = [1, 0];
		const discord = new DiscordRpc(log as never, local as never, { getGameScore: () => score } as never, none, { getCurrentPlayers: () => [] } as never, none, none, { getDiscordStatusEnabled: () => on } as never);
		const sent: unknown[] = [];
		(discord.rpc as unknown as { request: (command: string, args: { activity?: { state?: string } }) => Promise<void> }).request = async (_, { activity }) => void sent.push(activity?.state);
		discord['initDiscordEvents']();
		const flip = (to: boolean) => local.emit('FroggiSettings', { discordStatusEnabled: (on = to) });

		local.emit('GameScore', [1, 0]);
		jest.advanceTimersByTime(5000);
		flip(false);
		score = [2, 0];
		local.emit('GameScore', [0, 1]); // a match of Bingo: its rounds are not the score of the two who play
		jest.advanceTimersByTime(5000);
		flip(true);
		jest.advanceTimersByTime(5000);
		expect(sent).toEqual(['Player1 - Player2 (1 - 0)', undefined, 'Player1 - Player2 (2 - 0)']);
		jest.useRealTimers();
	});
});
