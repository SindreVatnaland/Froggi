import fs from 'fs';
import path from 'path';
import ts from 'typescript';
import { svelteRuntime } from './helpers/svelteRuntime';
import { CustomElement } from '../../frontend/src/lib/models/constants/customElement';
import { VisibilityOption, VisibilityToggle } from '../../frontend/src/lib/models/types/animationOption';
import type { MinigameMatch } from '../../frontend/src/lib/models/types/minigame';
import { bingoWinner, hasNoStats, matchChances, newMatch, roundWon, sceneShows, showsMinigame } from '../../frontend/src/lib/utils/minigame';

/** What an overlay that somebody already has shows while a match of Bingo or Iron Man is on stream. */
const root = process.cwd(), lib = path.join(root, 'frontend/src/lib');
const compiler = require(path.join(root, 'frontend/node_modules/svelte/compiler/index.js'));
const plain = (code: string, module = ts.ModuleKind.CommonJS) => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2022, module } }).outputText;
const store = (value: unknown) => ({ subscribe: (run: (value: unknown) => void) => (run(value), () => undefined) });
/** One of Froggi's own files with Svelte in it, with these stores. */
const load = (file: string, stores: Record<string, unknown> = {}, own: Record<string, unknown> = {}): any => {
	const source = file ? fs.readFileSync(path.join(lib, file), 'utf8') : '<script>let { children } = $props();</script>{@render children?.()}';
	const { js } = file.endsWith('.ts') ? compiler.compileModule(plain(source, ts.ModuleKind.ESNext), { generate: 'server' }) : compiler.compile(source, { generate: 'server' });
	const module = { exports: {} as any };
	new Function('require', 'module', 'exports', plain(js.code))((id: string) => {
		if (own[id]) return own[id];
		if (id.startsWith('svelte')) return svelteRuntime[id === 'svelte/internal/server' ? 'internal' : id.split('/').pop()!];
		if (id.endsWith('TextElement.svelte')) return load('');
		if (id.endsWith('elementCategories')) return load('components/obs/overlays/elementCategories.ts');
		if (id.endsWith('store.svelte')) return Object.fromEntries(Object.entries(stores).map(([name, value]) => [name, store(value)]));
		return require(id.startsWith('$lib') ? id.replace('$lib', path.join(root, 'build_electron/frontend/src/lib')) : path.join(root, 'build_electron/frontend/src/lib', path.dirname(file), id));
	}, module, module.exports);
	return module.exports;
};
const scene = (elements: CustomElement[], conditions: VisibilityOption[] = []) => ({ layers: [{ items: elements.map((elementId) => ({ elementId, data: { visibility: { selectedOptions: conditions.map((option) => ({ [option]: VisibilityToggle.True })) } } })) }] }) as never;
const match = (...rounds: ('local' | 'opponent')[]): MinigameMatch => rounds.reduce(roundWon, newMatch(3, 'm'));

describe('which scenes are about the match', () => {
	const shipped = (file: string) => {
		const overlay = JSON.parse(fs.readFileSync(path.join(root, 'demo-overlays', `${file}.json`), 'utf8')), found: Record<string, string> = {};
		for (const [key, value] of Object.entries<any>(overlay)) {
			const { set, game } = value?.layers ? sceneShows(value) : { set: false, game: false };
			if (set) found[key] = game ? 'and the running game' : 'the match';
		}
		return found;
	};

	test('of the overlays that come with Froggi: every scene with the set\'s score', () => {
		expect(shipped('Score')).toMatchObject({ inGame: 'the match' });
		expect(shipped('Tournament')).toMatchObject({ inGame: 'the match', postSet: 'the match' });
		expect(shipped('GameStats')).toEqual({ postGame: 'the match', postSet: 'the match' });
		expect(shipped('Highlights')).toMatchObject({ postGame: 'the match', postSet: 'the match' });
		expect(shipped('Doubles')).toMatchObject({ inGame: 'and the running game' });
		for (const file of ['Minigames', 'Minigames 73x60']) expect(shipped(file)).toEqual({ inGame: 'the match' });
		for (const file of ['hud', 'Player1 Controller', 'Current Player Controller']) expect(shipped(file)).toEqual({});
	});

	test('a condition on the score is enough, and stocks as pictures with conditions are the running game', () => {
		expect(sceneShows(scene([CustomElement.CustomImage], [VisibilityOption.MatchStatsPlayer1Score1]))).toEqual({ set: true, game: false });
		expect(sceneShows(scene([CustomElement.MatchPlayer1Score], [VisibilityOption.InGamePlayer2Stock3]))).toEqual({ set: true, game: true });
		for (const id of [CustomElement.MatchBestOf, CustomElement.BingoBoard, CustomElement.IronManPlayer2Roster, CustomElement.MinigameFriendLiveGame, CustomElement.MinigamePlayer1Progress]) expect(sceneShows(scene([id, CustomElement.MatchPlayer2Tag]))).toEqual({ set: true, game: false });
		expect(sceneShows(scene([CustomElement.InGamePlayer1Percent, CustomElement.MatchPlayer1Tag]))).toEqual({ set: false, game: true });
		expect(sceneShows(undefined)).toEqual({ set: false, game: false });
		expect([CustomElement.BingoBoard, CustomElement.MinigameGoal, CustomElement.MatchPlayer1Score].map((id) => showsMinigame(scene([id])))).toEqual([true, true, false]);
	});
});

describe('who Player 1 and 2 are', () => {
	const me = { playerIndex: 1, characterId: 2, characterColor: 3, connectCode: 'NOVA#001', displayName: 'Nova' }, stranger = { playerIndex: 0, characterId: 9, characterColor: 0, connectCode: 'REED#005', displayName: 'Reed' };
	const theirGame = { playerIndex: 0, frame: null, score: [0, 0], settings: { players: [{ playerIndex: 0, characterId: 20, characterColor: 1 }, { playerIndex: 1, characterId: 7, characterColor: 0 }] } };
	const onStream = { game: 'bingo', names: ['Nova', 'Kite'], progress: { mine: 0, theirs: 0, goal: 3, unit: 'lines' }, match: match('local'), onStream: true };
	const SCORE = scene([CustomElement.MatchPlayer1Score]), HUD = scene([CustomElement.InGamePlayer1Percent]), BOTH = scene([CustomElement.MatchPlayer1Score, CustomElement.InGamePlayer1Percent]);
	const sides = (shown: never, stores = {}) => {
		let given: any;
		const module = load('utils/sceneSides.svelte.ts', { currentPlayers: [stranger, me], currentPlayer: me, recentGames: ['a game'], previewFrozen: false, minigame: onStream, opponentGameState: theirGame, ironManSession: null, ...stores },
			{ svelte: { setContext: (_: string, value: unknown) => (given = value), getContext: () => given } });
		module.provideSceneSides(() => shown);
		const { players, games, match: about } = module.getSceneSides();
		return { who: players.map((p: any) => `${p.displayName} ${p.characterId} ${p.playerIndex}`), games: games.length, isMatch: !!about };
	};

	test('beside the score: me and my friend, each with their own character', () => {
		expect(sides(SCORE)).toEqual({ who: ['Nova 2 1', 'Kite 20 -1'], games: 0, isMatch: true });
	});

	test('my friend has not played yet: only the name', () => {
		expect(sides(SCORE, { opponentGameState: null }).who[1]).toBe('Kite undefined -1');
	});

	test('a scene without the score stays the running game', () => {
		expect(sides(HUD)).toEqual({ who: ['Reed 9 0', 'Nova 2 1'], games: 1, isMatch: false });
	});

	test('the score and percents in one scene: I am Player 1, and Player 2 is the one I play', () => {
		expect(sides(BOTH)).toEqual({ who: ['Nova 2 1', 'Reed 9 0'], games: 0, isMatch: true });
	});

	test('no match, one that is off the stream, or a frozen preview: as always', () => {
		const always = { who: ['Reed 9 0', 'Nova 2 1'], games: 1, isMatch: false };
		expect(sides(SCORE, { minigame: null })).toEqual(always);
		expect(sides(SCORE, { minigame: { ...onStream, onStream: false } })).toEqual(always);
		expect(sides(SCORE, { previewFrozen: true })).toEqual(always);
	});

	test('beside a board or a roster also before the match counts: my friend who still chooses, and alone me as Player 1', () => {
		const BOARD = scene([CustomElement.BingoBoard, CustomElement.MatchPlayer1Tag]), early = (names: (string | null)[], stores = {}) => sides(BOARD, { minigame: { ...onStream, names, match: null, onStream: false }, ...stores }).who;
		expect(early(['Nova', 'Kite'])).toEqual(['Nova 2 1', 'Kite undefined -1']);
		expect(early(['Nova', null])).toEqual(['Nova 2 1', 'Reed 9 0']); // Reed has the lower port
		expect(early(['Nova', null], { currentPlayers: [] })).toEqual(['Nova 2 1']);
		const withPercent = scene([CustomElement.BingoBoard, CustomElement.InGamePlayer1Percent]);
		expect(sides(withPercent, { minigame: { ...onStream, names: ['Nova', null], match: null } }).who).toEqual(['Reed 9 0', 'Nova 2 1']);
	});

	test('two at this computer: both are in the running game, by port', () => {
		const two = { minigame: { ...onStream, game: 'ironman', names: ['P1', 'Reed'] }, ironManSession: { role: 'local' }, currentPlayers: [{ ...me, displayName: '' }, stranger], opponentGameState: null };
		expect(sides(SCORE, two).who).toEqual(['P1 9 0', 'Reed 2 1']);
	});
});

describe('conditions, win chance and stats', () => {
	const condition = (option: VisibilityOption, now: MinigameMatch | null) => {
		const { postGameVisibilityOption } = load('components/obs/overlays/element/animations/visibilityConditions/PostGameVisibilityOptions.svelte');
		// The game that was just played: I lost it.
		const game = { gameEnd: { gameEndMethod: 2, lrasInitiatorIndex: -1, placements: [{ playerIndex: 0, position: 1 }, { playerIndex: 1, position: 0 }] }, settings: { players: [{ playerIndex: 0 }, { playerIndex: 1 }] }, lastFrame: { players: { 0: { post: { playerIndex: 0, stocksRemaining: 0 } }, 1: { post: { playerIndex: 1, stocksRemaining: 2 } } } } };
		return postGameVisibilityOption({ [option]: VisibilityToggle.True }, [{ playerIndex: 0 }, { playerIndex: 1 }], { playerIndex: 0 }, game, undefined, now);
	};

	test('who won: the round and the match, not the game of Melee', () => {
		expect(condition(VisibilityOption.PostGamePlayer2Win, null)).toBe(true);
		for (const [option, now, yes] of [
			[VisibilityOption.PostGamePlayer1Win, match('local'), true], [VisibilityOption.PostGamePlayer2Win, match('local'), false],
			[VisibilityOption.PostGamePlayer2Win, match(), false], [VisibilityOption.PostGamePlayer2Win, match('opponent'), true],
			[VisibilityOption.MatchPlayer1WonSet, match('local'), false], [VisibilityOption.MatchPlayer1WonSet, match('local', 'opponent', 'local'), true], [VisibilityOption.MatchPlayer2WonSet, match('opponent', 'opponent'), true],
		] as const) expect([option, now.score, condition(option, now)]).toEqual([option, now.score, yes]);
		expect(condition(VisibilityOption.PostGameCurrentPlayerWin, match('local'))).toBe(false); // that one asks about my game
	});

	test('which game runs, with whom, and whether my friend plays', () => {
		const { minigameVisibilityOption } = load('components/obs/overlays/element/animations/visibilityConditions/MinigameVisibilityOptions.svelte');
		const { BingoActive, IronManActive, IronManModeStandard, IronManPlayer2Won, MinigameAlone, MinigameFriend, MinigameFriendPlaying, MinigameMoreRounds } = VisibilityOption;
		const asked = [BingoActive, IronManActive, IronManModeStandard, IronManPlayer2Won, MinigameAlone, MinigameFriend, MinigameFriendPlaying, MinigameMoreRounds];
		const holds = (bingo: unknown, ironMan: unknown, now: unknown, friendPlays = false) => asked.filter((option) => {
			const [yes, no] = [VisibilityToggle.True, VisibilityToggle.False].map((want) => minigameVisibilityOption({ [option]: want }, bingo, ironMan, now, friendPlays));
			expect([option, no]).toEqual([option, !yes]);
			return yes;
		});
		const session = {}, crew = { settings: { variant: 'standard' }, winner: 'opponent' }, best = (bestOf: 1 | 3, onStream = true) => ({ names: ['Nova', 'Kite'], match: newMatch(bestOf, 'm'), onStream });
		expect(holds(null, null, null)).toEqual([]);
		expect(holds(session, null, { names: ['Nova', null], match: null, onStream: false })).toEqual([BingoActive, MinigameAlone]);
		expect(holds(session, null, best(3), true)).toEqual([BingoActive, MinigameFriend, MinigameFriendPlaying, MinigameMoreRounds]);
		expect(holds(null, crew, best(1))).toEqual([IronManActive, IronManModeStandard, IronManPlayer2Won, MinigameFriend]);
		expect(holds(null, crew, { names: ['Nova', 'Kite'], match: null, onStream: false })).toContain(MinigameFriend); // still chooses
		expect(holds(session, null, best(3, false))).toEqual([BingoActive]); // over, and somebody plays on
	});

	test('the chance to win the set is the one to win the match', () => {
		const { default: WinChance } = load('components/obs/overlays/elementRender/WinChance.svelte', { liveFightStats: {} });
		const progress = { mine: 2, theirs: 0, goal: 3, unit: 'lines' as const };
		const shows = (elementId: CustomElement, now: MinigameMatch | null) => svelteRuntime.server.render(WinChance, { props: { dataItem: { elementId, data: {} }, defaultPreview: false, style: {}, allPlayers: [], frame: null, score: now?.score ?? [0, 0], bestOf: 3, gameSettings: null, matchChances: now && matchChances({ progress, match: now }) } }).body.replace(/<!--.*?-->/g, '').trim();
		expect(shows(CustomElement.WinChanceSetPlayer1, null)).toBe('50%');
		const [mine, theirs] = [CustomElement.WinChanceSetPlayer1, CustomElement.WinChanceSetPlayer2].map((id) => parseInt(shows(id, newMatch(3, 'm'))));
		expect(mine).toBeGreaterThan(60);
		expect(mine + theirs).toBe(100);
		expect(shows(CustomElement.WinChanceSetPlayer1, match('local', 'local'))).toBe('100%');
		expect(shows(CustomElement.WinChanceGamePlayer1, match('local'))).toBe('–'); // no game runs
	});

	test('no stats of a set against strangers, and none of a friend whose games are not here', () => {
		const players = (friend: number) => [{ playerIndex: 0 }, { playerIndex: friend }] as never;
		for (const id of [CustomElement.LiveMatchTeam1Damage, CustomElement.PostGameMatchPlayer1OverallNeutralWinsCount, CustomElement.PostGamePlayer2Edgeguards, CustomElement.LiveTeam2Damage]) expect(hasNoStats(id, players(-1))).toBe(true);
		for (const id of [CustomElement.LiveTeam1Damage, CustomElement.PostGamePlayer1Edgeguards, CustomElement.MatchPlayer2Score, CustomElement.InGamePlayer2CharacterSeriesSymbol]) expect(hasNoStats(id, players(-1))).toBe(false);
		expect(hasNoStats(CustomElement.LiveTeam2Damage, players(1))).toBe(false);
	});
});

describe('the elements that are the same for both games', () => {
	const drawn = (elementId: CustomElement, now: unknown, preview = false) => {
		const at = 'components/obs/overlays/element';
		const { default: Minigame } = load(`${at}Render/Minigame.svelte`, { minigame: now }, { '../element/ProgressBar.svelte': load(`${at}/ProgressBar.svelte`), './FriendLiveGame.svelte': load('') });
		const html: string = svelteRuntime.server.render(Minigame, { props: { dataItem: { elementId, data: {} }, preview, style: {} } }).body.replace(/<!--.*?-->/g, '').trim();
		return html.match(/width: ?([\d.]+%)/)?.[1] ?? html;
	};
	const { MinigamePlayer1Progress, MinigamePlayer2Progress, MinigameGoal, MinigamePlayer1ProgressBar, MinigamePlayer2ProgressBar } = CustomElement;
	const all = (now: unknown, preview?: boolean) => [MinigamePlayer1Progress, MinigamePlayer2Progress, MinigameGoal, MinigamePlayer1ProgressBar, MinigamePlayer2ProgressBar].map((id) => drawn(id, now, preview));

	test('how far each is: numbers and bars, nothing of a friend alone, and a sample only in previews', () => {
		expect(all({ progress: { mine: 3, theirs: 0, goal: 5 } })).toEqual(['3', '0', '5', '60%', '0%']);
		expect(all({ progress: { mine: 3, theirs: null, goal: 5 } })).toEqual(['3', '', '5', '60%', '']);
		expect(all(null)).toEqual(['', '', '', '', '']);
		expect(all(null, true)).toEqual(['4', '2', '5', '80%', '40%']);
	});

	test('under "Bingo!": who has it, and both of us when it came in the same moment', () => {
		const says = (localWinner: boolean, oppWinner: boolean, opponentName: string | null = 'Kite', localName = 'Nova') => bingoWinner({ winState: { localWinner, oppWinner }, localName, opponentName } as never);
		expect([says(true, false), says(false, true), says(true, true), says(true, false, null, 'You')]).toEqual(['Nova wins', 'Kite wins', 'Nova and Kite', 'You win']);
	});

	test('my friend\'s game: the last picture stays a moment after its end, and goes at once with my friend', () => {
		jest.useFakeTimers();
		(globalThis as any).window = { electron: true }; // the file asks at once where it runs
		const { opponentGameState, friendGame } = load('utils/store.svelte', undefined, { '$app/env': { browser: false }, 'svelte-device-info': {} });
		const seen: unknown[] = [], settings = { stageId: 31, players: [] };
		const stop = friendGame.subscribe((game: any) => seen.push(game && game.frame));
		const now = () => seen.at(-1);
		expect(now()).toBeNull();
		opponentGameState.set({ settings, frame: 'one', playerIndex: 1 });
		expect(now()).toBe('one');
		opponentGameState.set({ settings, frame: null, playerIndex: 1 });
		expect(now()).toBe('one');
		jest.advanceTimersByTime(1400);
		opponentGameState.set({ settings, frame: 'two', playerIndex: 1 }); // the next game: nothing of the last one takes it away
		jest.advanceTimersByTime(5000);
		expect(now()).toBe('two');
		opponentGameState.set({ settings, frame: null, playerIndex: 1 });
		jest.advanceTimersByTime(1500);
		expect(now()).toBeNull();
		opponentGameState.set({ settings, frame: 'three', playerIndex: 1 });
		opponentGameState.set(null);
		expect(now()).toBeNull();
		stop();
		jest.useRealTimers();
	});
});
