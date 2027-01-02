import 'reflect-metadata';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { mcpContext } from '../../electron/services/mcp/mcpContext';
import { registerSetReadTools, registerSetWriteTools, whoIs } from '../../electron/services/mcp/tools/setResults';
import { closeAll, froggi, game } from './helpers/setHarness';
import { newMatch } from '../../frontend/src/lib/utils/minigame';

jest.mock('electron', () => ({}));
afterAll(closeAll);

/** Froggi's own services, and what an AI gets from its tools. */
async function withAi() {
	const f = await froggi();
	Object.assign(mcpContext, {
		setService: f.set, storeGames: f.games, storePlayers: f.players, storeLiveStats: f.live, clientEmitter: { emit: (topic: string, ...payload: unknown[]) => f.emitNow(topic, ...payload) },
		startggService: { getState: () => ({ user: null, link: null, correcting: null }) },
	});
	const server = new McpServer({ name: 'test', version: '0' });
	registerSetReadTools(server);
	registerSetWriteTools(server, 'Claude');
	const tools = (server as unknown as { _registeredTools: Record<string, { handler: (args: object, extra?: object) => Promise<{ content: { text: string }[]; isError?: boolean }> }> })._registeredTools;
	return {
		f,
		call: async (name: string, args: object = {}) => {
			const { content, isError } = await tools[name].handler(args);
			return isError ? { error: content[0].text } : JSON.parse(content[0].text);
		},
	};
}

describe('the AI corrects the set in Froggi', () => {
	it('"Game 2 was won by Nova": the answer is the set afterwards', async () => {
		const { f, call } = await withAi();
		await f.startSet(5, ['Nova', 'Kite']);
		await f.play(game(1), game(2));
		expect(await call('get_current_set')).toMatchObject({ set: { player1: 'Nova', score: [1, 1], bestOf: 5 }, games: [{ game: 1, winner: 'Nova', stage: 'Battlefield', characters: ['Fox', 'Marth'] }, { winner: 'Kite' }] });
		expect(await call('correct_set', { change: 'game_winner', game: 2, who: 'nova', why: 'quit by mistake' })).toMatchObject({ set: { score: [2, 0] }, games: [{}, { winner: 'Nova', changedByHost: 'quit by mistake' }] });
		expect(await call('correct_set', { change: 'game_as_played', game: 2 })).toMatchObject({ set: { score: [1, 1] } });
		expect(await call('correct_set', { change: 'game_does_not_count', game: 1 })).toMatchObject({ set: { score: [0, 1] }, games: [{ winner: null, doesNotCount: true, changedByHost: 'Corrected with Claude' }, {}] });
	});

	it('somebody quit: it knows who has the point for now, and agreeing is no change', async () => {
		const { f, call } = await withAi();
		await f.startSet(5, ['Nova', 'Kite']);
		await f.play(game(1, { end: 'quits' }));
		expect((await call('get_current_set')).games).toEqual([expect.objectContaining({ winner: 'Nova', why: 'Kite left the game', whoGetsThePoint: expect.stringContaining('Nova has it for now') })]);
		const [agreed] = (await call('correct_set', { change: 'game_winner', game: 1, who: 'Nova' })).games;
		expect([agreed, f.score()]).toEqual([expect.objectContaining({ winner: 'Nova', why: 'Kite left the game' }), [1, 0]]);
		expect(Object.keys(agreed)).not.toEqual(expect.arrayContaining([expect.stringMatching(/whoGetsThePoint|changedByHost/)]));
		expect(await call('correct_set', { change: 'game_winner', game: 1, who: 'Kite' })).toMatchObject({ set: { score: [0, 1] }, games: [{ winner: 'Kite', changedByHost: 'Corrected with Claude' }] });
	});

	it('a game that is missing, names, best of, sides and the end', async () => {
		const { f, call } = await withAi();
		await f.startSet(3, ['Nova', 'Kite']);
		await f.play(game(1));
		const added = await call('correct_set', { change: 'add_game', who: 'Kite', stage: 'Dreamland' });
		expect(added).toMatchObject({ set: { score: [1, 1] }, games: [{}, { winner: 'Kite', stage: 'Dream Land N64', addedByHand: true, characters: ['Fox', 'Marth'] }] });
		expect((await call('correct_set', { change: 'add_game', who: 'Kite', stage: 'Nowhere' })).error).toContain('Nowhere');
		expect(await call('correct_set', { change: 'name', who: 'Kite', name: 'Echo' })).toMatchObject({ set: { player2: 'Echo' } });
		expect(await call('correct_set', { change: 'best_of', bestOf: 5 })).toMatchObject({ set: { bestOf: 5, over: false } });
		expect(await call('correct_set', { change: 'swap_sides' })).toMatchObject({ set: { player1: 'Echo', player2: 'Nova', score: [1, 1] } });
		expect(await call('correct_set', { change: 'end_match', who: 'Nova' })).toMatchObject({ set: { over: true, winner: 'Nova', endedByHost: true } });
	});

	it('a match of Bingo is on stream: the AI knows its rounds, and that they are not the set\'s', async () => {
		const { f, call } = await withAi();
		await f.startSet(3, ['Nova', 'Kite']);
		await f.play(game(1));
		f.games.showMinigame({ game: 'bingo', names: ['Nova', 'Juno'], progress: { mine: 1, theirs: 0, goal: 3, unit: 'lines' }, match: { ...newMatch(5, 'm'), score: [0, 2] }, onStream: true });
		expect(await call('get_current_set')).toMatchObject({ minigameOnStream: { game: 'bingo', players: ['Nova', 'Juno'], bestOf: 5, rounds: [0, 2] }, set: { score: [1, 0], anotherMatchIsOnStream: true } });
		f.games.hideMatch();
		expect(await call('get_current_set')).not.toHaveProperty('minigameOnStream');
	});

	it('nothing happens when it is not clear what is meant', async () => {
		const { f, call } = await withAi();
		expect(await call('correct_set', { change: 'end_match', who: '1' })).toHaveProperty('error');
		await f.startSet(3, ['Nova', 'Kite']);
		await f.play(game(1));
		for (const wrong of [{ change: 'game_winner', game: 2, who: 'Nova' }, { change: 'game_winner', game: 1, who: 'Moss' }, { change: 'game_winner', game: 1 }, { change: 'game_winner', who: 'Nova' }, { change: 'name', who: 'Nova' }, { change: 'best_of' }])
			expect(await call('correct_set', wrong)).toHaveProperty('error');
		expect(f.score()).toEqual([1, 0]);
	});

	it('knows who is meant', () => {
		const two = ['FRG | Nova', 'Zero2'];
		expect([whoIs('nova', two), whoIs('FRG | Nova', two), whoIs('2', two), whoIs('player 1', two), whoIs('zero', two), whoIs('o', two), whoIs('', two)]).toEqual([0, 0, 1, 0, 1, undefined, undefined]);
	});
});
