import 'reflect-metadata';
import { EventEmitter } from 'events';
import { DiscordRpc } from '../../electron/services/discord';

describe('Discord status', () => {
	it('the switch in Settings takes it away at once, keeps it away, and brings it back', () => {
		jest.useFakeTimers();
		const local = new EventEmitter(), log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
		let on = true;
		const none = {} as never;
		const discord = new DiscordRpc(log as never, local as never, none, none, { getCurrentPlayers: () => [] } as never, none, none, { getDiscordStatusEnabled: () => on } as never);
		const sent: unknown[] = [];
		(discord.rpc as unknown as { request: (command: string, args: { activity?: { state?: string } }) => Promise<void> }).request = async (_, { activity }) => void sent.push(activity?.state);
		discord['initDiscordEvents']();
		const flip = (to: boolean) => local.emit('FroggiSettings', { discordStatusEnabled: (on = to) });

		local.emit('GameScore', [1, 0]);
		jest.advanceTimersByTime(5000);
		flip(false);
		local.emit('GameScore', [2, 0]);
		jest.advanceTimersByTime(5000);
		flip(true);
		jest.advanceTimersByTime(5000);
		expect(sent).toEqual(['Player1 - Player2 (1 - 0)', undefined, 'Player1 - Player2 (2 - 0)']);
		jest.useRealTimers();
	});
});
