import 'reflect-metadata';
import { EventEmitter } from 'events';
import { DiscordRpc } from '../../electron/services/discord';
import { LiveStatsScene } from '../../frontend/src/lib/models/enum';

const player = (playerIndex: number, characterId: number, connectCode = '', displayName = '', more = {}) => ({ playerIndex, port: playerIndex + 1, characterId, connectCode, displayName, startStocks: 4, ...more });
const post = (stocksRemaining: number, percent: number) => ({ post: { stocksRemaining, percent } });
const LINK = 'https://nova.example';
const labels = (a: Record<string, any>): string[] => a.buttons.map((b: { label: string }) => b.label);

/** The status with made-up services: `sent` = what Discord got, newest last. */
function start() {
	const local = new EventEmitter(), log = { info: jest.fn(), warn: jest.fn(), error: jest.fn() };
	const now = {
		on: true, watch: false, link: undefined as string | undefined, score: [1, 0], scene: LiveStatsScene.Menu, mode: 'ranked',
		playing: false, frame: null as object | null, settings: {} as object,
		players: [player(0, 0, 'NOVA#123', 'nova on slippi'), player(1, 12, 'KITE#456', 'kite on slippi')] as object[],
		teamNames: ['', ''], set: undefined as object | undefined, refuses: 0,
	};
	const names: (string | null)[] = [];
	const discord = new DiscordRpc(
		log as never, local as never,
		{ getGameScore: () => now.score } as never,
		{ get playing() { return now.playing; }, getGameSettings: () => ({ ...now.settings, matchInfo: { mode: now.mode } }), getGameFrame: () => now.frame, getStatsScene: () => now.scene, getBestOf: () => 3 } as never,
		{ getCurrentPlayers: () => now.players, getTeamNames: () => now.teamNames } as never,
		{ getCurrentPlayer: async () => ({ rank: { current: { rank: 'DIAMOND 2', rating: 2104.4 } } }) } as never,
		{ getPublicUrl: () => now.link, setDiscordName: (name: string | null) => names.push(name) } as never,
		{ getDiscordStatusEnabled: () => now.on, getDiscordWatchLive: () => now.watch } as never,
		{ getStrikeState: () => now.set } as never,
	);
	const sent: Record<string, any>[] = [];
	(discord.rpc as unknown as { request: unknown }).request = async (_: string, { activity }: { activity?: Record<string, any> }) => {
		sent.push(activity ?? {});
		if (now.refuses-- > 0) throw new Error('child "activity" fails');
	};
	discord['initDiscordEvents']();
	const wait = () => jest.advanceTimersByTimeAsync(6000);
	const tell = async (event: string, value?: unknown) => (local.emit(event, value), await wait(), sent.at(-1)!);
	const game = (stageId = 31) => (Object.assign(now, { playing: true, frame: null, scene: LiveStatsScene.InGame, settings: { gameStartId: `${Math.random()}`, stageId } }), tell('GameSettings', now.settings));
	const frame = (players: object) => tell('GameFrame', (now.frame = { frame: 600, players }));
	const over = (score: number[], scene = LiveStatsScene.PostGame) => (Object.assign(now, { playing: false, frame: null, score, scene }), tell('LiveStatsSceneChange', scene));
	return { now, sent, names, rpc: discord.rpc as unknown as EventEmitter & { user?: { username: string } }, game, frame, over, tell, log };
}

describe('Discord status', () => {
	beforeEach(() => void jest.useFakeTimers());
	afterEach(() => void jest.useRealTimers());

	it('a game online: the mode, the score, both characters and the rank', async () => {
		const { game } = start(), a = await game();
		expect([a.details, a.state, a.status_display_type]).toEqual(['Ranked, game 2', 'NOVA#123 1 - 0 KITE#456', 1]);
		expect(a.assets).toEqual({ large_image: 'https://sindrevatnaland.github.io/Froggi/matchup/0-12.jpg', large_text: 'Captain Falcon vs Peach on Battlefield', small_image: 'diamond_2', small_text: 'Diamond 2, 2104' });
		expect(a.buttons).toEqual([{ label: 'NOVA - CF - 4 - 0%', url: 'https://slippi.gg/user/NOVA-123' }, { label: 'KITE - Peach - 4 - 0%', url: 'https://slippi.gg/user/KITE-456' }]);
		expect(a.timestamps.end).toBeGreaterThan(Date.now());
	});

	it("somebody else's game through a broadcast isn't one the person plays", async () => {
		const { now, game, tell } = start();
		const menu = (await tell('GameScore')).details;
		const settings = { gameStartId: 'b', stageId: 31, isBroadcast: true };
		Object.assign(now, { playing: settings, settings, scene: LiveStatsScene.InGame });
		expect((await tell('GameSettings', settings)).details).toBe(menu);
		expect((await game()).details).toBe('Ranked, game 2');
	});

	it('a set on the Dashboard: its names and round, not while another match is on stream', async () => {
		const { now, game, over, tell } = start();
		now.players = [player(0, 0, '', 'Nova'), player(1, 12, '', 'Kite')];
		now.set = { phase: 'playing', bestOf: 5, round: 'Winners Semi-Final' };
		const a = await game();
		expect([a.details, a.state]).toEqual(['Winners Semi-Final, game 2', 'Nova 1 - 0 Kite']);
		now.set = { phase: 'playing', bestOf: 5 };
		expect((await tell('GameScore', [2, 0])).details).toBe('Best of 5, game 2');
		now.set = { phase: 'playing', bestOf: 5, round: 'Winners Semi-Final', elsewhere: true };
		now.mode = 'local';
		expect((await tell('GameScore')).details).toBe('Local, game 2');
		now.set = { phase: 'setComplete', bestOf: 5, round: 'Winners Semi-Final' };
		expect((await over([3, 0], LiveStatsScene.PostSet)).details).toBe('Winners Semi-Final, set over');
	});

	it('without any name the characters say who plays', async () => {
		const { now, game } = start();
		now.players = [player(0, 0), player(1, 12)];
		expect((await game()).state).toBe('Captain Falcon 1 - 0 Peach');
	});

	it('their name for an answer to a report: the unique one, nothing while the status is switched off', async () => {
		const { now, names, rpc, tell } = start();
		rpc.user = { username: 'nova', global_name: 'Nova!' } as never;
		await tell('FroggiSettings', {});
		now.on = false;
		await tell('FroggiSettings', { discordStatusEnabled: false });
		expect(names).toEqual(['nova', null]);
	});

	it('alone (Home-Run Contest) nobody is made up', async () => {
		const { now, game } = start();
		now.players = [player(0, 0), { ...player(1, 0), characterId: undefined }];
		const a = await game();
		expect([a.state, a.assets.large_image, ...labels(a)]).toEqual(['Captain Falcon', 'stage_31', 'Get Froggi']);
	});

	it('doubles: both teams, the stage as the picture and the stocks of each team', async () => {
		const { now, game, frame, tell } = start(), team = (teamId: number) => ({ teamId, isTeams: true });
		now.mode = 'teams';
		now.players = [player(0, 0, 'NOVA#1', 'Nova', team(0)), player(1, 12, 'KITE#1', 'Kite', team(1)), player(2, 9, 'ECHO#1', 'Echo', team(0)), player(3, 2, 'MOSS#1', 'Moss', team(1))];
		const a = await game();
		expect([a.details, a.state, a.assets.large_image, a.assets.large_text]).toEqual(['Teams, game 2', 'Nova & Echo 1 - 0 Kite & Moss', 'stage_31', 'Battlefield']);
		const b = await frame({ 0: post(3, 20), 1: post(1, 0), 2: post(2, 80), 3: null });
		expect(labels(b)).toEqual(['Nova & Echo - 5 stocks', 'Kite & Moss - 1 stock']);
		// The host swapped the sides: team 1 is no longer the one with the lowest port.
		now.players = [1, 0, 3, 2].map((i) => now.players[i]);
		now.score = [0, 1];
		const c = await tell('GameScore');
		expect([c.state, ...labels(c)]).toEqual(['Kite & Moss 0 - 1 Nova & Echo', 'Kite & Moss - 1 stock', 'Nova & Echo - 5 stocks']);
	});

	it('characters nobody can choose have no picture', async () => {
		const { now, game } = start();
		now.players = [player(0, 26, 'NOVA#123'), player(1, 12, 'KITE#456')];
		expect((await game()).assets.large_image).toBe('stage_31');
	});

	it('"Watch live": only with the switch and a public address, only in a game, and it follows both', async () => {
		const { now, game, frame, over, tell } = start();
		now.link = `${LINK}/`;
		expect((await game()).buttons).toHaveLength(2);
		now.watch = true;
		const a = await tell('FroggiSettings', {});
		expect(a.buttons).toEqual([{ label: 'Watch live', url: `${LINK}/live` }, { label: 'CF 4, 0% vs Peach 4, 0%', url: 'https://slippi.gg/user/NOVA-123' }]);
		expect(a.assets.large_url).toBe(`${LINK}/live`);
		expect(labels(await frame({ 0: post(3, 45.3), 1: post(2, 88) }))[1]).toBe('CF 3, 45% vs Peach 2, 88%');
		now.link = undefined; // and the game is paused: no frame comes after it
		const gone = await tell('RemoteAccessStatus');
		expect([labels(gone)[0], gone.assets.large_url]).toEqual(['NOVA - CF - 3 - 45%', undefined]);
		now.link = LINK;
		const after = await over([1, 0]);
		expect([after.details, after.buttons, after.assets.large_url, after.timestamps]).toEqual(['Ranked, between games', [{ label: 'Get Froggi', url: 'https://sindrevatnaland.github.io/Froggi/' }], undefined, undefined]);
	});

	it('the address leaves a lobby too, as the switch goes off or the link is gone', async () => {
		const { now, tell } = start();
		now.link = LINK;
		now.watch = true;
		const lobby = await tell('BingoLobbyState', { role: 'guest', opponentConnected: true, opponentName: 'Kite' });
		expect(labels(lobby)).toEqual(['Watch live', 'Get Froggi']);
		now.watch = false;
		expect(labels(await tell('FroggiSettings', {}))).toEqual(['Get Froggi']);
		now.watch = true;
		await tell('FroggiSettings', {});
		now.link = undefined;
		expect(labels(await tell('TailscaleStatus'))).toEqual(['Get Froggi']);
	});

	it('the menu shows the rank, and the friends list says Froggi', async () => {
		const { game, over } = start();
		await game();
		const a = await over([1, 0], LiveStatsScene.Menu);
		expect([a.details, a.state, a.status_display_type, a.assets.large_image]).toEqual(['In the menu', 'Diamond 2, 2104', undefined, 'menu']);
	});

	it('a lobby can be joined, and a minigame stays while its games are played', async () => {
		const { now, sent, game, frame, over, tell } = start(), join = (a: Record<string, any>) => [a.details, a.secrets, a.buttons, a.party?.size];
		await tell('DirectState', { role: 'host', code: 'ABCDE' });
		const waits = ['Bingo, lobby', { join: 'ABCDE' }, undefined, [1, 2]];
		expect(join(await tell('BingoLobbyState', { role: 'host', opponentConnected: false }))).toEqual(waits);
		expect((await game()).details).toBe('Ranked, game 2');
		expect(join(await over([1, 0]))).toEqual(waits); // friends can still join between games
		await game();
		expect((await tell('BingoLobbyState', null)).details).toBe('Ranked, game 2'); // closed in the middle of one
		const session = { board: { id: 'b', size: 5 }, settings: { winCondition: 3, difficulty: 'normal' }, localName: 'Nova', opponentName: 'Kite', role: 'host', opponentConnected: true, startedAt: 1, winState: { scoreTarget: 5, localScore: 2, oppScore: 1 } };
		await tell('BingoState', { session });
		const during = await game();
		expect([during.details, during.state, during.secrets, during.assets.large_image]).toEqual(['Bingo 5x5, 3 lines', 'Nova 40%, Kite 20%', undefined, 'bingo']);
		sent.length = 0;
		await frame({ 0: post(3, 45), 1: post(2, 88) });
		expect(sent).toEqual([]); // a minigame shows nothing of it
		now.score = [1, 1];
		const back = await tell('BingoState', { session: null });
		expect([back.details, back.assets.small_image, labels(back)[0]]).toEqual(['Ranked, game 3', 'diamond_2', 'NOVA - CF - 3 - 45%']);
	});

	it('a game counts from its start to its end, whatever the scene says, and a replay is none', async () => {
		const { now, game, over, tell } = start();
		await game();
		now.scene = LiveStatsScene.PostGame; // the game before it was read only now, or the host chose it
		expect((await tell('LiveStatsSceneChange', now.scene)).details).toBe('Ranked, game 2');
		expect((await over([1, 0], LiveStatsScene.WaitingForDolphin)).details).toBe('In the menu'); // nobody switches scenes
		await game();
		expect((await over([2, 0], LiveStatsScene.RankChange)).details).toBe('Ranked, set over');
		Object.assign(now, { settings: { gameStartId: 'r', stageId: 8, isSimulated: true }, scene: LiveStatsScene.InGame });
		expect((await tell('GameSettings', now.settings)).details).toBe('In the menu');
	});

	it('between games it follows what the host does with the set', async () => {
		const { now, game, over, tell } = start(), sides = (one: string, two: string) => [player(0, 0, '', one), player(1, 12, '', two)];
		now.mode = 'local';
		now.players = sides('Nova', 'Kyte');
		now.set = { phase: 'striking', bestOf: 5, round: 'Winners Final' };
		await game();
		await over([1, 0], LiveStatsScene.StrikePhase);
		now.players = sides('Nova', 'Kite');
		expect((await tell('CurrentPlayers')).state).toBe('Nova 1 - 0 Kite');
		now.set = { phase: 'setComplete', bestOf: 5, round: 'Winners Final' };
		expect((await tell('StrikeState')).details).toBe('Winners Final, set over');
		now.set = { phase: 'charSelect', bestOf: 5, round: 'Grand Final' }; // others play it, and the last two are still there
		now.score = [0, 0];
		expect((await tell('GameScore')).details).toBe('In the menu');
	});

	it('a game starts and ends with many events: only what is true at the end goes out', async () => {
		const { now, sent, game, over, tell } = start();
		await game();
		sent.length = 0;
		void tell('GameScore');
		await over([2, 0]);
		now.score = [0, 0];
		void tell('GameScore');
		await game(8);
		expect(sent.map((a) => a.details)).toEqual(['Ranked, set over', 'Ranked, game 1']);
	});

	it('an older Discord that refuses gets what every version takes', async () => {
		const { now, game, sent, log } = start();
		now.refuses = 1;
		const a = await game();
		expect([sent[0].status_display_type, sent[0].assets.large_image]).toEqual([1, 'https://sindrevatnaland.github.io/Froggi/matchup/0-12.jpg']);
		expect([a.status_display_type, a.assets.large_image, a.state]).toEqual([undefined, 'stage_31', 'NOVA#123 1 - 0 KITE#456']);
		expect(log.warn.mock.calls.filter(([text]) => /refused/.test(text))).toHaveLength(1);
	});

	it('long names fit: lines of 128 and buttons of 32 characters', async () => {
		const { now, game, frame } = start(), long = 'An unbelievably long name that somebody typed for a joke at the venue';
		now.players = [player(0, 21, '', long), player(1, 15, '', long)];
		now.set = { phase: 'playing', bestOf: 5, round: long + long };
		now.watch = !!(now.link = LINK);
		await game();
		const a = await frame({ 0: post(4, 999), 1: post(4, 999) });
		expect(Math.max(a.details.length, a.state.length)).toBeLessThanOrEqual(128);
		expect(labels(a)).toEqual(['Watch live', 'YLink 4, 999% vs Puff 4, 999%']);
	});

	it('the switch in Settings takes it away at once, keeps it away, and brings it back', async () => {
		const { now, sent, game, tell } = start();
		await game();
		sent.length = 0;
		await tell('FroggiSettings', { discordStatusEnabled: (now.on = false) });
		now.score = [2, 0];
		await tell('GameScore', [0, 1]); // a match of Bingo: its rounds are not the score of the two who play
		expect(sent).toEqual([{}]); // taken away, and nothing after it
		await tell('FroggiSettings', { discordStatusEnabled: (now.on = true) });
		expect(sent.at(-1)!.state).toBe('NOVA#123 2 - 0 KITE#456');
	});
});
