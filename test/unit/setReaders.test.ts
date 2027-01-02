import 'reflect-metadata';
import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { at, closeAll, FALCO, FOX, froggi, game, mango, MARTH, SHEIK, stranger, zain } from './helpers/setHarness';
import { svelteRuntime } from './helpers/svelteRuntime';
import { FlowService } from '../../electron/services/flowService';
import { ElectronCommandStore } from '../../electron/services/store/storeCommands';
import { WebhookService } from '../../electron/services/webhookService';
import { SCENE_SWITCHING_FLOW } from '../../frontend/src/lib/content/sceneFlow';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { VisibilityOption, VisibilityToggle } from '../../frontend/src/lib/models/types/animationOption';
import { CHARACTERS_EXTERNAL_INTERNAL } from '../../frontend/src/lib/models/constants/characterData';
import { InGameState, LiveStatsScene } from '../../frontend/src/lib/models/enum';
import '../../frontend/src/lib/utils/finite'; // elements load it, Electron doesn't
import { gameKind, getWinnerSide, withHostResult } from '../../frontend/src/lib/utils/gamePredicates';
import { sidesOf } from '../../frontend/src/lib/utils/sides';
import { gameData } from '../../frontend/src/lib/utils/startgg';
import { winnersKnown } from '../../frontend/src/lib/utils/strikeSides';
import { setWinnerOf } from '../../frontend/src/lib/utils/strikeStageStatus';

/** ElectronCommandStore opens Froggi's own settings: here a file beside the compiled tests. */
jest.mock('electron-store', () => {
	const Real = jest.requireActual('electron-store');
	return class extends Real { constructor(options: object = {}) { super({ cwd: `${process.cwd()}/build_electron/test/command-store`, ...options }); } };
});

/** Everybody who READS the results of a set: overlays, flows, webhooks, Home, the dashboard, start.gg. */
const DIRECT = 'mode.direct-2026-a', NEXT = 'mode.direct-2026-b', UNRANKED = 'mode.unranked-2026-u', RANKED = 'mode.ranked-2026-r';
const foreign = (winner: number, n = 1, id = UNRANKED) => game(winner, { id, n, players: [mango(1), stranger(2)] });
const online = (winner: number, n: number, more = {}) => game(winner, { id: DIRECT, n, ...more });
type Froggi = Awaited<ReturnType<typeof froggi>>;

/** Froggi's own webhook and flow service on top of `f`, with the shipped "Scene switching" flow turned on. */
const none: any = new Proxy({}, { get: (_, key) => (key === 'then' ? undefined : key === 'scope' ? () => none : () => undefined) });
const running: FlowService[] = [];
const flows = (f: Froggi) => {
	const events = f.set['localEmitter'], messages = f.set['messageHandler'];
	const players = { getCurrentPlayers: () => f.live1() } as never;
	const webhooks = new WebhookService(none, events, none, { getEnabled: () => false } as never, players, none, none);
	const service = new FlowService(none, events, none, none, { initializing: new Promise(() => undefined) } as never, Object.assign(Object.create(messages), { getTailscaleUrl: () => null, getNgrokUrl: () => null, getPublicUrl: () => undefined }) as never,
		f.live, players, { getCurrentPlayerConnectCode: () => '' } as never, f.set['strikeStore'], none, webhooks, none, f.games, { liveReplayFile: null } as never, none, { usedNames: [] } as never, { getInfo: () => null } as never, none);
	running.push(service);
	service['flows'] = [SCENE_SWITCHING_FLOW];
	service['lastRun'].get = () => 0; // these games take a few ms, the pause between two runs is 250 ms
	const seen = { events: [] as string[], started: [] as Record<string, unknown>[] };
	const handle = service['handle'].bind(service);
	service['handle'] = (event) => {
		seen.events.push(event.type);
		if (event.type === 'gameStart') seen.started.push(event.tokens ?? {});
		return handle(event);
	};
	return { ...seen, state: () => service.gameStateObject(), scene: () => f.live.getStatsScene() };
};

// ── The overlay elements themselves: Froggi's own .svelte files, drawn as text by Svelte itself ──
const root = process.cwd(), lib = path.join(root, 'frontend/src/lib');
const svelte = (file: string, source = fs.readFileSync(path.join(lib, file), 'utf8'), stores: Record<string, unknown> = {}) => {
	const { js } = require(path.join(root, 'frontend/node_modules/svelte/compiler/index.js')).compile(source, { generate: 'server' });
	const module = { exports: {} as any };
	const load = (id: string): unknown => {
		if (id.startsWith('svelte')) return svelteRuntime[id === 'svelte/internal/server' ? 'internal' : id.split('/').pop()!];
		if (id.endsWith('TextElement.svelte')) return svelte('', '<script>let { children } = $props();</script>{@render children?.()}');
		if (id.endsWith('store.svelte')) return Object.fromEntries(Object.entries(stores).map(([name, value]) => [name, { subscribe: (run: (value: unknown) => void) => (run(value), () => undefined) }]));
		if (id.endsWith('colorOverlay')) return { colorOverlay: () => ({}) };
		if (/^\.\/Recent(Game|Match)\//.test(id)) return svelte(`components/obs/overlays/elementRender/${id}`);
		if (id.endsWith('/elementCategories')) return svelte('', `<script module lang="ts">${fs.readFileSync(path.join(lib, 'components/obs/overlays/elementCategories.ts'), 'utf8')}</script>`);
		if (id.endsWith('sceneSides.svelte')) return { getSceneSides: () => ({ players: stores.currentPlayers }) };
		if (id.endsWith('CharacterPicture.svelte')) return svelte('', '<script>let { characterId, skinId } = $props();</script>{`/image/characters/${characterId}/${skinId}/stock.png`}');
		if (id.endsWith('.svelte')) return svelte('', '<script>let { player } = $props();</script>{player ? player.characterId : "nobody"}'); // an icon
		return require(id.replace('$lib', path.join(root, 'build_electron/frontend/src/lib')));
	};
	const code = ts.transpileModule(js.code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
	new Function('require', 'module', 'exports', code)(load, module, module.exports);
	return module.exports;
};
/** An element on the page: what it shows (a picture is its address), also after its values changed. */
const element = (file: string, elementId: number, props: object, stores = {}, data = {}) => {
	const { default: Element } = svelte(`components/obs/overlays/elementRender/${file}`, undefined, stores);
	const now = { dataItem: { elementId, data: { image: {}, css: {}, ...data } }, defaultPreview: false, style: {}, ...props };
	const text = () => svelteRuntime.server.render(Element, { props: now }).body.replace(/<!--.*?-->/g, '').replace(/<img[^>]*? src="([^"]*)"[^>]*>/g, '$1').replace(/<[^>]+>/g, '').trim();
	return { text, set: (next: object) => void Object.assign(now, next) };
};

/** Some `let name = $derived(…)` and functions of a page, run as they stand in its file. */
const lines = (file: string, names: string[], values: object): any => {
	const source = fs.readFileSync(path.join(root, 'frontend/src', file), 'utf8');
	const code = names.map((name) => source.match(new RegExp(`^\\t(?:let ${name} = \\$derived.*(?:\\);|[({[]\\n[\\s\\S]*?^\\t[)}\\]][^\\n]*\\);)$|function ${name}\\([\\s\\S]*?^\\t}$)`, 'm'))![0].replace('\tlet ', 'var '));
	const js = ts.transpileModule(code.join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2020 } }).outputText;
	const $derived = Object.assign((value: unknown) => value, { by: (make: () => unknown) => make() });
	return new Function('$derived', ...Object.keys(values), `${js}; return { ${names.join(', ')} };`)($derived, ...Object.values(values));
};

beforeAll(() => void jest.spyOn(console, 'log').mockImplementation(() => undefined));
afterAll(async () => {
	for (const service of running) service['timers'].forEach((timer) => clearTimeout(timer));
	await closeAll();
});
jest.setTimeout(30000);

describe('Readers: The mode of the game being played', () => {
	it.each([3, 5] as const)('an unranked game runs while the host starts a best of %i: it is no part of the set', async (bestOf) => {
		const f = await froggi();
		const g = foreign(1);
		await f.start(g);
		await f.startSet(bestOf);
		await f.end(g);
		const after = f.score();
		await f.play(online(2, 1), online(2, 2, { stage: 8 })); // the set itself: Zain wins twice
		expect([after, f.winners()]).toEqual([[0, 0], ['Zain', 'Zain']]);
	});

	it('an unranked game runs while the host starts a best of 3, the set before was a best of 5', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }), online(1, 3, { stage: 3 }));
		await f.emit('ResetSet');
		const g = foreign(1);
		await f.start(g);
		await f.startSet(3);
		await f.end(g);
		expect(f.score()).toEqual([0, 0]);
	});

	it('an unranked game runs while the host starts another best of 5', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }), online(1, 3, { stage: 3 }));
		const g = foreign(1);
		await f.start(g);
		await f.startSet(5);
		await f.end(g);
		expect(f.score()).toEqual([0, 0]);
	});

	it('flows know that a ranked game is ranked, while it is played and right after', async () => {
		const f = await froggi(), { state } = flows(f);
		const g = foreign(1, 1, RANKED);
		await f.start(g);
		const during = state().mode;
		await f.end(g);
		expect([during, state().mode]).toEqual(['ranked', 'ranked']);
	});
});

describe('Readers: The shipped flow "Scene switching"', () => {
	it('a friendly after the set, which the host has not closed: "Post game", not "Post set"', async () => {
		const f = await froggi(), { scene, state } = flows(f);
		await f.startSet(3);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		const over = scene();
		await f.play(online(2, 3));
		expect([over, f.stream(), state().set.isComplete, scene()]).toEqual([LiveStatsScene.PostSet, [0, 1], false, LiveStatsScene.PostGame]);
	});

	it('a ranked match is over at 2-0, also while a best of 5 of the host waits', async () => {
		const f = await froggi(), { state } = flows(f);
		await f.startSet(5);
		await f.play(foreign(1, 1, RANKED), foreign(1, 2, RANKED));
		expect([f.stream(), state().set.isComplete, state().match.bestOf]).toEqual([[2, 0], true, 3]);
	});

	it('the host loads games 1 and 2 while game 3 is played: the overlay stays "In game"', async () => {
		const f = await froggi(), { scene, events } = flows(f);
		const [one, two, three] = [online(1, 1, { ago: 900 }), online(2, 2, { stage: 8, ago: 500 }), online(1, 3, { stage: 3 })];
		f.found(one, two);
		await f.startSet(5);
		await f.start(three);
		const before = scene();
		await f.emit('LoadSetGames', [one.file, two.file], true, false);
		expect([before, scene(), events.filter((type) => type === 'gameEnd').length]).toEqual([LiveStatsScene.InGame, LiveStatsScene.InGame, 0]);
	});
});

describe('Readers: Every game has its own sides', () => {
	/** Mango (Fox) on port 1, then a new Slippi session: he is on port 2. Zain has Marth. */
	const moved = async (from: [number, number] = [1, 2], to: [number, number] = [2, 1]) => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(from[0], { id: DIRECT, players: [mango(from[0]), zain(from[1])] }), game(to[1], { id: NEXT, stage: 8, players: [mango(to[0]), zain(to[1])] }));
		return { f, recentGames: await f.games.getRecentGames(), currentPlayers: f.live1() };
	};

	it('"Current set, game 1": the icons are of the people who played it', async () => {
		const { f, ...props } = await moved();
		expect(f.stream()).toEqual([1, 1]);
		expect(sidesOf(props.recentGames[0]).map(([p]) => p.characterId)).toEqual([FOX, MARTH]);
		const shown = [CustomElement.CurrentSetGame1Player1Character, CustomElement.CurrentSetGame1Player2Character].map((id) => element('RecentMatchSummary/Game1.svelte', id, props).text());
		expect(shown).toEqual([String(FOX), String(MARTH)]);
	});

	it('the condition "Game 1: Player 1 has a stock left"', async () => {
		const { postGame1SummaryVisibilityOption: shows } = svelte('components/obs/overlays/element/animations/visibilityConditions/PostGame1SummaryVisibilityOptions.svelte');
		const { recentGames, currentPlayers } = await moved(); // Mango won game 1 with 2 stocks
		expect([VisibilityOption.PostGame1SummaryPlayer1Win, VisibilityOption.PostGame1SummaryPlayer1Stock2, VisibilityOption.PostGame1SummaryPlayer2Stock1].map((option) => !!shows({ [option]: VisibilityToggle.True }, currentPlayers, currentPlayers[0], recentGames))).toEqual([true, true, false]);
	});

	it('the condition "Game 1: current player won" goes by the result of the set: who left, or what the host said', async () => {
		const { postGame1SummaryVisibilityOption: shows } = svelte('components/obs/overlays/element/animations/visibilityConditions/PostGame1SummaryVisibilityOptions.svelte');
		const { recentGames, currentPlayers } = await moved(); // Mango won game 1
		const won = (games: unknown[]) => [0, 1].map((slot) => !!shows({ [VisibilityOption.PostGame1SummaryCurrentPlayerWin]: VisibilityToggle.True }, currentPlayers, currentPlayers[slot], games));
		const other = recentGames.map((game, i) => (i ? game : { ...game, score: [0, 1], resultOverride: { winnerSlot: 1, note: '', quit: true } }));
		expect([won(recentGames), won(other)]).toEqual([[true, false], [false, true]]);
	});

	it('the condition "Player 1 won the last game" goes with the people when the host swaps their sides', async () => {
		const { postGameVisibilityOption: shows } = svelte('components/obs/overlays/element/animations/visibilityConditions/PostGameVisibilityOptions.svelte');
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1), game(1)); // Mango
		const [p1, p2] = [VisibilityOption.PostGamePlayer1Win, VisibilityOption.PostGamePlayer2Win];
		const now = () => [f.shown(), f.stream(), ...[p1, p2].map((option) => [VisibilityToggle.True, VisibilityToggle.False].map((is) => !!shows({ [option]: is }, f.live1(), undefined, f.live.getGameStats())))];
		expect(now()).toEqual([['Mango', 'Zain'], [2, 0], [true, false], [false, true]]);
		await f.emit('SwapSides', 'sides');
		expect(now()).toEqual([['Zain', 'Mango'], [0, 2], [false, true], [true, false]]);
	});

	it('the condition "Player 1 won the last game" follows the result the host gives that game later', async () => {
		const { postGameVisibilityOption: shows } = svelte('components/obs/overlays/element/animations/visibilityConditions/PostGameVisibilityOptions.svelte');
		const f = await froggi();
		await f.startSet(3);
		await f.play(game(1), game(1)); // Mango twice
		const now = async () => {
			const last = withHostResult(f.live.getGameStats()!, await f.games.getRecentGames());
			return [VisibilityOption.PostGamePlayer1Win, VisibilityOption.PostGamePlayer2Win].map((option) => !!shows({ [option]: VisibilityToggle.True }, f.live1(), undefined, last));
		};
		expect(await now()).toEqual([true, false]);
		await f.emit('RecentGamesSetResult', 0, { winnerSlot: 1, note: 'another game of the set' });
		expect(await now()).toEqual([true, false]);
		await f.emit('RecentGamesSetResult', 1, { winnerSlot: 1, note: 'the wrong one left' });
		expect(await now()).toEqual([false, true]);
		await f.emit('SwapSides', 'sides'); // the result stays with its person
		expect(await now()).toEqual([true, false]);
		await f.emit('RecentGamesSetResult', 1, { winnerSlot: null, note: 'does not count' });
		expect(await now()).toEqual([false, false]);
		await f.emit('RecentGamesSetResult', 1, null);
		expect(await now()).toEqual([false, true]);
	});

	it('the conditions "You won game 1" to "You won game 5": neither yes nor no before that game is over', async () => {
		const f = await froggi();
		await f.play(online(1, 1)); // Mango
		const recentGames = await f.games.getRecentGames(), [me] = f.live1();
		const holds = (you: unknown, is: VisibilityToggle) => [1, 2, 3, 4, 5].filter((n) => svelte(`components/obs/overlays/element/animations/visibilityConditions/PostGame${n}SummaryVisibilityOptions.svelte`)
			[`postGame${n}SummaryVisibilityOption`]({ [VisibilityOption[`PostGame${n as 1}SummaryCurrentPlayerWin`]]: is }, f.live1(), you, recentGames));
		expect([holds(me, VisibilityToggle.True), holds(me, VisibilityToggle.False), holds(undefined, VisibilityToggle.True)]).toEqual([[1], [], []]);
	});

	it('statistics stay with their people while a game runs in which they changed ports', async () => {
		const f = await froggi();
		await f.startSet(5);
		/** Mango wins with 3 edge cancels and 30 dash dances, Zain has 1 and 10. */
		const counted = (port: number, other: number, more: object) => {
			const g = game(port, { ...more, players: [mango(port), zain(other)] }), stats = g.replay.getStats();
			const actionCounts = stats.actionCounts.map((a: { playerIndex: number }) => (a.playerIndex === port - 1 ? { ...a, edgeCancelCount: { success: 3, slow: 0 }, dashDanceCount: 30 } : { ...a, edgeCancelCount: { success: 1, slow: 0 }, dashDanceCount: 10 }));
			g.replay.getStats = () => ({ ...stats, actionCounts });
			return g;
		};
		const now = () => {
			const props = { currentPlayers: f.live1(), currentPlayer: f.live1()[0], postGame: f.live.getGameStats(), matchStats: f.live.getMatchStats() };
			const shown = (file: string, ...names: (keyof typeof CustomElement)[]) => names.map((name) => element(file, CustomElement[name], props).text()).join(' ');
			return {
				game: [shown('EdgeStats.svelte', 'PostGamePlayer1EdgeCancels', 'PostGamePlayer2EdgeCancels'), shown('RecentGame.svelte', 'PostGamePlayer1ActionCountDashDance', 'PostGamePlayer2ActionCountDashDance')],
				set: [shown('EdgeStats.svelte', 'PostGameMatchPlayer1EdgeCancels', 'PostGameMatchPlayer2EdgeCancels'), shown('RecentMatch.svelte', 'PostGameMatchPlayer1ActionCountDashDance', 'PostGameMatchPlayer2ActionCountDashDance', 'PostGameMatchCurrentPlayerActionCountDashDance')],
			};
		};
		await f.play(counted(1, 2, { id: DIRECT }));
		const before = now(), next = counted(2, 1, { id: NEXT, stage: 8 });
		await f.start(next);
		const during = now();
		await f.end(next);
		const one = { game: ['3 1', '30 10'], set: ['3 1', '30 10 30'] };
		expect([before, during, now()]).toEqual([one, one, { ...one, set: ['6 2', '60 20 60'] }]);
	});

	it('the statistics of a set are empty until its first game is over, also after another match', async () => {
		const f = await froggi();
		const sent: unknown[] = [];
		f.stats['localEmitter'].on('CurrentMatch', (stats) => sent.push(Object.keys(stats).length > 0));
		await f.play(foreign(1)); // somebody else
		expect([!!f.live.getMatchStats(), sent.at(-1)]).toEqual([true, true]);
		const next = online(1, 1);
		await f.start(next);
		expect([f.live.getMatchStats(), sent.at(-1)]).toEqual([undefined, false]);
		await f.end(next);
		expect([!!f.live.getMatchStats(), sent.at(-1)]).toEqual([true, true]);
		await f.startSet(3, ['One', 'Two']);
		expect([f.live.getMatchStats(), sent.at(-1)]).toEqual([undefined, false]);
	});

	it('doubles: the second player of a team, also when the teams changed ports', async () => {
		const f = await froggi();
		const [fox, marth, falco, sheik] = [FOX, MARTH, FALCO, SHEIK];
		await f.play(
			game(1, { players: [at(1, fox, 0), at(2, marth, 1), at(3, falco, 0), at(4, sheik, 1)] }),
			game(1, { stage: 8, players: [at(1, marth, 1), at(2, fox, 0), at(3, sheik, 1), at(4, falco, 0)] }),
		);
		const props = { recentGames: await f.games.getRecentGames() };
		const shown = [1, 2].map((n) => (['t1p1', 't2p1', 't1p2', 't2p2'] as const).map((playerSlot) =>
			element(`RecentMatchSummary/Game${n}.svelte`, CustomElement[`CurrentSetGame${n as 1 | 2}Player1Character`], props, {}, { playerSlot }).text()));
		expect([f.stream(), shown]).toEqual([[1, 1], Array(2).fill([fox, marth, falco, sheik].map(String))]);
	});

	it('the score of a HUD counts games added by hand, also without stage striking; the score under "Stage striking" is only of a set from the Dashboard', async () => {
		const f = await froggi();
		const stores = () => ({ gameScore: f.stream(), gameSettings: undefined, assetPacks: [], isElectron: false, strikeSeconds: null, urls: {} });
		const scores = () => [['RecentMatchSummary/RecentGame.svelte', CustomElement.CurrentSetGameRecentPlayer1Score, CustomElement.CurrentSetGameRecentPlayer2Score] as const, ['Striking.svelte', CustomElement.StrikePlayer1Score, CustomElement.StrikePlayer2Score] as const]
			.map(([file, ...ids]) => ids.map((id) => element(file, id, { strikeState: f.set.getState() }, stores()).text()).join('-'));
		await f.play(online(1, 1));
		await f.addByHand(2);
		expect(scores()).toEqual(['1-1', '0-0']);
		await f.startSet(5);
		await f.play(online(1, 2));
		await f.addByHand(1);
		expect(scores()).toEqual(['2-0', '2-0']);
	});

	it.each(['CurrentPlayer', 'Player1', 'Player2'])('statistics of a game and of a set are what their names say: %s', (who) => {
		const of = (count: number, total: number) => ({ count, total, ratio: count / total });
		// Three minutes: 27 openings for 4 kills, 1200 inputs, 18 of 32 neutral exchanges won. In slippi's ratios `total` is what `count` is divided by: kills, minutes.
		const overall = [{ playerIndex: 0, openingsPerKill: of(27, 4), inputsPerMinute: of(1200, 3), digitalInputsPerMinute: of(945, 3), neutralWinRatio: of(18, 32), counterHitRatio: of(1, 3), beneficialTradeRatio: of(2, 3) }];
		for (const [folder, name] of [['RecentGame', 'PostGame'], ['RecentMatch', 'PostGameMatch']]) {
			const shown = (what: string) => element(`${folder}/${folder}${who}OverallStats.svelte`, CustomElement[`${name}${who}Overall${what}` as keyof typeof CustomElement], { playerIndex: 0, stats: { overall, stocks: [] } }).text();
			const counts = { playerIndex: 0, ledgegrabCount: 7, dashDanceCount: 90, grabCount: { success: 17, fail: 12 }, groundTechCount: { in: 2, away: 3, neutral: 5, fail: 16 }, lCancelCount: { success: 77, fail: 9 } };
			const counted = (what: string) => element(`${folder}/${folder}${who}ActionCount.svelte`, CustomElement[`${name}${who}ActionCount${what}` as keyof typeof CustomElement], { playerIndex: 0, stats: { actionCounts: [counts] } }).text();
			expect(counted('LedgeGrab')).toBe('7');
			expect(['Grab', 'GroundTech', 'LCancel'].map((what) => ['Success', 'Fail'].map((how) => counted(`${what}${how}Percent`)))).toEqual([['58.6%', '41.4%'], ['38.5%', '61.5%'], ['89.5%', '10.5%']]);
			expect(['OpeningsTotal', 'OpeningsPerKill', 'InputsTotal', 'InputsPerMinute', 'InputsPerSecond', 'DigitalInputsTotal', 'DigitalInputsPerMinute', 'DigitalInputsPerSecond'].map(shown)).toEqual(['27', '6.8', '1200', '400', '6.67', '945', '315', '5.25']);
			expect(['NeutralWinsRatio', 'CounterHitRatio', 'BeneficialTradeRatio'].map(shown)).toEqual(['56.3%', '33.3%', '66.7%']);
			// Without a kill there is no such number: slippi has null, the set's sum 15 / 1.
			const noKill = [{ ...overall[0], openingsPerKill: { count: 15, total: 0, ratio: name === 'PostGame' ? null : 15 } }];
			expect(element(`${folder}/${folder}${who}OverallStats.svelte`, CustomElement[`${name}${who}OverallOpeningsPerKill` as keyof typeof CustomElement], { playerIndex: 0, stats: { overall: noKill, stocks: [] } }).text()).toBe('–');
		}
		// The editor has an example for it, also when Froggi doesn't know who you are.
		expect(element('RecentMatch.svelte', CustomElement[`PostGameMatch${who}OverallOpeningsTotal` as keyof typeof CustomElement], { defaultPreview: true, currentPlayer: {}, matchStats: {} }).text()).toMatch(/^\d+$/);
		// Won with two stocks left; the other player lost the last one too.
		const stock = (playerIndex: number, count: number, endFrame: number | null) => ({ playerIndex, count, endFrame });
		const stocks = [stock(0, 3, 900), stock(1, 2, 1500), stock(1, 1, 2700), stock(0, 2, null)];
		expect([0, 1].map((playerIndex) => element(`RecentGame/RecentGame${who}OverallStats.svelte`, CustomElement[`PostGame${who}OverallStocksRemaining` as keyof typeof CustomElement], { playerIndex, stats: { overall, stocks } }).text())).toEqual(['2', '0']);
	});

	it('more than five games: the last five', async () => {
		const f = await froggi();
		for (const winner of [1, 2, 1, 2, 1, 2] as const) await f.addByHand(winner);
		const props = { recentGames: await f.games.getRecentGames() };
		expect([1, 5].map((n) => [1, 2].map((side) => element(`RecentMatchSummary/Game${n}.svelte`, CustomElement[`CurrentSetGame${n as 1 | 5}Player${side as 1 | 2}Score`], props).text()).join('-'))).toEqual(['1-1', '3-3']);
	});

	it('"Current set, game 2" and "game 3" show the second and the third game', async () => {
		const f = await froggi();
		await f.play(online(1, 1, { stage: 31 }), online(2, 2, { stage: 8 }), online(1, 3, { stage: 3 }));
		const props = { recentGames: await f.games.getRecentGames(), currentPlayers: f.live1() };
		const score = (n: 1 | 2 | 3) => [1, 2].map((side) => element(`RecentMatchSummary/Game${n}.svelte`, CustomElement[`CurrentSetGame${n}Player${side as 1 | 2}Score`], props).text()).join('-');
		expect([score(1), score(2), score(3)]).toEqual(['1-0', '1-1', '2-1']);
	});
});

describe('Readers: The same on Home', () => {
	it('"Recent games": the opponent of a game that was played on another port', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(game(1, { id: DIRECT }), game(1, { id: NEXT, stage: 8, players: [mango(2), zain(1)] }));
		const games = await f.games.getRecentGames();
		const { seen } = lines('lib/components/home/Home.svelte', ['seen'], { $currentPlayer: f.live1()[0], $recentGames: games, sidesOf, getWinnerSide, gameKind });
		expect([f.shown()[0], games.map((g) => seen(g)).map(({ mine, opponent }) => [mine, opponent.displayName])]).toEqual(['Mango', [[FOX, 'Zain'], [FOX, 'Zain']]]);
	});
});

describe('Readers: Player 1 sits on the higher port', () => {
	/** The stock icons of the shipped overlay "HUD", for Player 1 and 2. */
	const icons = (f: Froggi) => {
		const stores = { currentPlayers: f.live1(), gameSettings: f.live.getGameSettings(), gameFrame: { players: Object.fromEntries(f.live1().map((p) => [p.playerIndex, { post: { internalCharacterId: CHARACTERS_EXTERNAL_INTERNAL[p.characterId!] } }])) } };
		return f.live1().map((player) => element('PackCharacter.svelte', player === f.live1()[0] ? CustomElement.InGamePlayer1Character : CustomElement.InGamePlayer2Character, {}, stores).text());
	};
	const coloured = (one: number, two: number) => game(one, { id: DIRECT, players: [{ ...mango(one), characterColor: 1 }, { ...zain(two), characterColor: 3 }] });
	const [greenFox, whiteMarth] = [`/image/characters/${FOX}/1/stock.png`, `/image/characters/${MARTH}/3/stock.png`];

	it('the stock icons have the costume of their player, also after "Swap sides"', async () => {
		const f = await froggi();
		await f.start(coloured(1, 2));
		const before = icons(f);
		await f.emit('SwapSides', 'sides');
		expect([before, icons(f)]).toEqual([[greenFox, whiteMarth], [whiteMarth, greenFox]]);
	});

	it('the stock icons on ports 1 and 3', async () => {
		const f = await froggi();
		await f.start(coloured(1, 3));
		expect(icons(f)).toEqual([greenFox, whiteMarth]);
	});

	it('controller commands are on (Windows): Player 1 and 2 stay who they are while the game is played', async () => {
		const f = await froggi();
		await f.start(online(1, 1));
		await f.emit('SwapSides', 'sides'); // Zain (port 2) is Player 1
		const before = f.shown();
		f.live.setGameState(InGameState.Running);
		const commands = new ElectronCommandStore(none, none, none, none, { getCurrentPlayers: () => f.live1() } as never, { getCurrentPlayerConnectCode: () => 'MANG#0' } as never, f.live, none, { initializing: new Promise(() => undefined) } as never);
		commands.getControllerIndex({}); // asked at every input of the controllers
		expect([before, f.shown()]).toEqual([['Zain', 'Mango'], ['Zain', 'Mango']]);
	});
});

describe('Readers: Names on stream', () => {
	it('"Swap sides" between two games: the name element turns with the score', async () => {
		const f = await froggi();
		await f.play(online(1, 1));
		const props = () => ({ currentPlayers: f.live1(), gameScore: f.stream(), gameSettings: f.live.getGameSettings() });
		const [name, score] = [CustomElement.MatchPlayer1Tag, CustomElement.MatchPlayer1Score].map((id) => element('Match/CurrentMatch.svelte', id, props()));
		expect([name.text(), score.text()]).toEqual(['Mango', '1']);
		await f.emit('SwapSides', 'sides');
		for (const shown of [name, score]) await shown.set(props());
		expect([name.text(), score.text()]).toEqual(['Zain', '0']);
	});

	it('back in the set after a match against somebody else: the "In game" scene has the name of who plays', async () => {
		const f = await froggi();
		flows(f);
		await f.startSet(5);
		await f.play(online(1, 1), foreign(2));
		const props = () => ({ currentPlayers: f.live1(), gameScore: f.stream(), gameSettings: f.live.getGameSettings() });
		const shown: ReturnType<typeof element>[] = []; // an overlay makes its elements when the scene comes on
		f.set['localEmitter'].on('LiveStatsSceneChange', () => shown.push(element('Match/CurrentMatch.svelte', CustomElement.MatchPlayer2Tag, props())));
		await f.start(online(1, 2, { stage: 8 }));
		await shown.at(-1)!.set(props());
		expect([f.shown()[1], f.stream(), shown.at(-1)!.text()]).toEqual(['Zain', [1, 0], 'Zain']);
	});

	it('"Game starts" hands on the people and characters of this game', async () => {
		const f = await froggi(), { started } = flows(f);
		await f.play(online(1, 1), online(1, 2, { players: [mango(1), zain(2, FOX)] }), foreign(1));
		expect(started.map((keys) => [keys['players.2.name'], keys['players.2.character']])).toEqual([['Zain', 'Marth'], ['Zain', 'Fox'], ['Random', 'Falco']]);
	});

	it('the ranks come after "Game starts", each to its player, also when the host swapped the sides meanwhile', async () => {
		const f = await froggi(), { started } = flows(f);
		let answer = () => {};
		const asked = new Promise<void>((done) => (answer = done));
		f.stats['api'] = { getPlayerWithRankStats: async (player: { connectCode: string }) => (await asked, { ...player, rank: { current: { rating: player.connectCode === 'MANG#0' ? 2500 : 2100 } } }) } as never;
		const starting = f.start(online(1, 1));
		await new Promise((done) => f.set['localEmitter'].once('GameSettings', done));
		await f.emit('SwapSides', 'sides');
		const before = f.live1().map((p) => p.rank?.current?.rating);
		answer();
		await starting;
		expect([started.length, before, f.live1().map((p) => [p.displayName, p.rank?.current?.rating])]).toEqual([1, [undefined, undefined], [['Zain', 2100], ['Mango', 2500]]]);
	});

	it('the dashboard has the names of the people whose score it shows', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(1, 1), foreign(2)); // the set is 1-0, then a stranger beats Mango in a match of its own
		const values = { $strikeState: f.set.getState(), $gameScore: f.stream(), $currentPlayers: f.live1(), $recentGames: await f.games.getRecentGames(), $gameSettings: f.live.getGameSettings() };
		const page = lines('routes/obs/dashboard/+page.svelte', ['inSet', 'setOnStream', 'p1', 'p2', 'p1Name', 'p2Name', 'score0', 'score1'], { ...values, isDoubles: false });
		expect([`${page.p1Name} ${page.score0}`, `${page.p2Name} ${page.score1}`]).toEqual(['Mango 0', 'Random 1']);
	});

	it('Home, "Recent games": won or lost is what the game was, not who is ahead', async () => {
		const f = await froggi();
		await f.startSet(5);
		await f.play(online(2, 1), online(1, 2, { stage: 8 }), online(1, 3, { stage: 3 }), online(2, 4, { stage: 28 })); // Mango: lost, won, won, lost
		const games = await f.games.getRecentGames();
		const { seen } = lines('lib/components/home/Home.svelte', ['seen'], { $currentPlayer: f.live1()[0], $recentGames: games, sidesOf, getWinnerSide, gameKind });
		expect(games.map((g) => seen(g).result)).toEqual(['Lost', 'Won', 'Won', 'Lost']);
	});
});

describe('Readers: A match against somebody else is on stream, and the host adds a game of the set by hand', () => {
	/** What start.gg would get (as in setList.test.ts). */
	const reported = ({ set }: Froggi) => {
		const state = set.getState();
		const entrants = [state.sidesSwapped ? state.p2Name : state.p1Name, state.sidesSwapped ? state.p1Name : state.p2Name].map((name) => ({ id: name, name, tags: [name] }));
		return winnersKnown(state) ? gameData(state.games, { id: '1', entrants } as never, !!state.sidesSwapped).map((g) => g.winnerId) : 'who won?';
	};
	/** Mango is ahead 1-0. Then he plays a stranger, from port 1 or 2, and the host adds game 2, which Zain won. */
	const added = async (port: number, bestOf: 3 | 5 = 5) => {
		const f = await froggi();
		await f.startSet(bestOf);
		await f.play(online(1, 1), game(port, { id: UNRANKED, players: [mango(port), stranger(3 - port)] }));
		await f.addByHand(2);
		return f;
	};

	it.each([1, 2])('Mango had port %i there: he wins game 3 of the set', async (port) => {
		const f = await added(port);
		await f.play(online(1, 3, { stage: 3 }));
		expect([f.winners(), reported(f), f.stream(), f.shown()]).toEqual([['Mango', 'Zain', 'Mango'], ['Mango', 'Zain', 'Mango'], [2, 1], ['Mango', 'Zain']]);
	});

	it.each([1, 2])('Mango had port %i there: he wins game 3 and the best of 3', async (port) => {
		const f = await added(port, 3);
		await f.play(online(1, 3, { stage: 3 }));
		const state = f.set.getState();
		expect([state.phase, setWinnerOf(state) === 1 ? state.p1Name : state.p2Name, reported(f)]).toEqual(['setComplete', 'Mango', ['Mango', 'Zain', 'Mango']]);
	});

	it.each([1, 2])('Mango had port %i there: the names on stream are those of the score', async (port) => {
		const f = await added(port);
		expect([f.stream(), f.shown()]).toEqual([[1, 1], ['Mango', 'Zain']]);
	});
});

describe('Readers: The same, but the host adds the game from its replay', () => {
	it.each(['LoadSetGames', 'AddSetGameFromReplay'])('%s: the names on stream are those of the score', async (event) => {
		const f = await froggi();
		const [one, two] = [online(1, 1, { ago: 900 }), online(2, 2, { stage: 8, ago: 600 })];
		await f.startSet(5);
		await f.play(one, foreign(1));
		f.found(two);
		await (event === 'LoadSetGames' ? f.emit(event, [one.file, two.file], true, false) : f.emit(event, two.file, 1));
		expect([f.stream(), f.shown()]).toEqual([[1, 1], ['Mango', 'Zain']]);
	});
});

describe('Readers: What the texts say', () => {
	it('"Keep the score in the next Slippi session" off: a new session begins at 0-0, but a started set always goes on', async () => {
		const f = await froggi();
		await f.emit('SetContinueSetAcrossSessions', false);
		await f.play(online(1, 1), game(1, { id: NEXT, stage: 8 }));
		const without = f.stream();
		await f.startSet(5);
		await f.play(online(1, 1), game(1, { id: NEXT, stage: 8 }));
		expect([without, f.stream()]).toEqual([[1, 0], [2, 0]]);
	});

	it('the shipped flow "Highlights" empties its list of the set at {{newSet}}: at the end it has no clips of a match against somebody else', async () => {
		const f = await froggi(), { started } = flows(f);
		await f.startSet(5);
		await f.play(online(1, 1), foreign(1), online(1, 2, { stage: 8 }));
		const clips = started.reduce((list: string[], keys, i) => [...(keys.newSet ? [] : list), ['set, game 1', 'Mango vs Random', 'set, game 2'][i]], []);
		expect(clips).not.toContain('Mango vs Random');
	});
});

describe('Readers: The game number', () => {
	it('a rematch in the same Slippi match: its first game is game 1', async () => {
		const f = await froggi(), { started, state } = flows(f);
		await f.startSet(3);
		await f.play(online(1, 1), online(1, 2, { stage: 8 }));
		await f.startSet(3);
		await f.play(online(1, 3));
		expect([f.stream(), started.at(-1)?.gameNumber, state().match.gameNumber]).toEqual([[1, 0], 1, 1]);
	});
});

describe('names on stream, online', () => {
	const FIRST = 'mode.direct-2026-12-22T20:00:00.00-0', LADDER = 'mode.ranked-2026-12-22T21:00:00.00-0';

	it('start.gg knows whose Slippi code it is: the names of the set, from the first second', async () => {
		const f = await froggi();
		Object.assign(f.codes, { 'MANG#0': 'Newt', 'ZAIN#0': 'Reed' });
		await f.startSet(5, ['FRG | Reed', 'Newt']);
		const one = game(1, { id: FIRST });
		await f.strike(MARTH, FOX);
		await f.start(one); // Newt has the lower port
		expect([f.shown(), f.set.getState().p1Name, !!f.set.getState().sidesSure]).toEqual([['Newt', 'FRG | Reed'], 'Newt', false]);
		await f.end(one);
		expect([f.shown(), f.stream(), f.winners()]).toEqual([['Newt', 'FRG | Reed'], [1, 0], ['Newt']]);
		await f.emit('ResetSet');
		expect(f.shown()).toEqual(['Mango', 'Zain']);
	});

	it('started while they play: at once', async () => {
		const f = await froggi();
		Object.assign(f.codes, { 'MANG#0': 'Newt', 'ZAIN#0': 'Reed' });
		const one = game(2, { id: FIRST });
		await f.start(one);
		expect(f.shown()).toEqual(['Mango', 'Zain']);
		await f.startSet(5, ['Reed', 'Newt']);
		expect(f.shown()).toEqual(['Newt', 'Reed']);
		await f.end(one);
		expect([f.shown(), f.set.getState().p1Name, f.stream(), f.winners()]).toEqual([['Newt', 'Reed'], 'Newt', [0, 1], ['Reed']]);
	});

	it('nobody knows who is who: the names on Slippi, until the host says it', async () => {
		const f = await froggi();
		await f.startSet(5, ['Reed', 'Newt']);
		await f.strike(FOX, FOX);
		const one = game(1, { id: FIRST, players: [mango(1, FOX), zain(2, FOX)] });
		await f.start(one);
		expect(f.shown()).toEqual(['Mango', 'Zain']);
		await f.end(one);
		expect(f.shown()).toEqual(['Mango', 'Zain']);
		await f.emit('StrikePeople', true);
		expect([f.shown(), f.winners()]).toEqual([['Newt', 'Reed'], ['Newt']]);
	});

	it('ranked in between: the others have their own names, and the ranks change none', async () => {
		const f = await froggi();
		Object.assign(f.codes, { 'MANG#0': 'Newt', 'ZAIN#0': 'Reed' });
		await f.startSet(5, ['Reed', 'Newt']);
		await f.strike(MARTH, FOX);
		await f.play(game(1, { id: FIRST }));
		const ladder = game(2, { id: LADDER, players: [stranger(1), mango(2)] });
		await f.start(ladder);
		expect(f.shown()).toEqual(['Random', 'Mango']);
		await f.end(ladder);
		await f.play(game(1, { id: FIRST, n: 2 }));
		expect([f.shown(), f.stream()]).toEqual([['Newt', 'Reed'], [2, 0]]);
		await f.emit('ResetSet');
		expect(f.shown()).toEqual(['Mango', 'Zain']);
	});
});

describe('a game added by hand after somebody else\'s match', () => {
	it('has nothing of that match: the next game is counted as if it had not been there', async () => {
		const names = async (before: boolean) => {
			const f = await froggi();
			await f.startSet(5, ['Reed', 'Newt']);
			if (before) await f.play(game(1, { id: UNRANKED, players: [stranger(1), mango(2)] }));
			await f.addByHand(1);
			expect([f.shown(), f.stream()]).toEqual([before ? ['Reed', 'Newt'] : expect.anything(), [1, 0]]);
			await f.play(online(1, 1));
			return [f.winners(), f.stream(), f.score()];
		};
		expect(await names(true)).toEqual(await names(false));
	});
});

describe('a game that runs, whatever scene is on stream', () => {
	it('replays loaded meanwhile are not announced as its end', async () => {
		const f = await froggi();
		const [first, now] = [game(1, { ago: 60 }), game(2)];
		await f.startSet(5);
		await f.strike(FOX, MARTH);
		await f.start(now);
		f.live.setStatsScene(LiveStatsScene.StrikePhase); // the host looks at the striking
		f.found(first);
		const ends = jest.spyOn(f.live, 'setGameStats');
		await f.emit('LoadSetGames', [first.file], true, false);
		expect(ends).not.toHaveBeenCalled();
		await f.end(now);
		expect([ends.mock.calls.length, f.stream(), f.score()]).toEqual([1, [1, 1], [1, 1]]);
	});
});
