import { getContext, setContext } from 'svelte';
import { fromStore } from 'svelte/store';
import type { MinigameMatch } from '$lib/models/types/minigame';
import type { Scene } from '$lib/models/types/overlay';
import type { GameStats, Player } from '$lib/models/types/slippiData';
import { matchPlayers, sceneShows, showsMinigame } from './minigame';
import { currentPlayer, currentPlayers, ironManSession, minigame, opponentGameState, previewFrozen, recentGames } from './store.svelte';

const KEY = 'sceneSides';

/**
 * Who Player 1 and 2 are for everything in a scene. The two who play, but while a match of Bingo or Iron Man is on stream, a
 * scene with the set's score, its best of, a Bingo board or a roster is about that match: I am Player 1 and my friend is
 * Player 2. Where it also shows the running game (percent, stocks, controllers), Player 2 is the one I play.
 * A scene with a Bingo board or a roster (and without the running game) is about us before that too: while my friend still
 * chooses characters, and alone, where I am Player 1 as on the roster, whatever my port is, also before my first game.
 */
export interface SceneSides {
	readonly players: Player[];
	/** What the set's score counts: none in a match, it counts rounds. */
	readonly games: GameStats[];
	/** null = this scene has nothing to do with a match. */
	readonly match: MinigameMatch | null;
}

function sidesOf(scene: () => Scene | undefined): SceneSides {
	const running = fromStore(currentPlayers), me = fromStore(currentPlayer), games = fromStore(recentGames), frozen = fromStore(previewFrozen);
	const now = fromStore(minigame), friendGame = fromStore(opponentGameState), ironMan = fromStore(ironManSession);
	const shows = $derived(sceneShows(scene()));
	const match = $derived(shows.set && now.current?.onStream && !frozen.current ? now.current.match : null);
	const early = $derived(showsMinigame(scene()) && !shows.game && !now.current?.match && !frozen.current ? now.current : null);
	const twoHere = $derived(ironMan.current?.role === 'local');
	const place = (player: Player) => (twoHere ? player.playerIndex : Number(player.playerIndex !== me.current?.playerIndex));
	const inGame = $derived(running.current.length === 2 ? [...running.current].sort((a, b) => place(a) - place(b)) : running.current);
	// The friend's game comes 30 times a second: only another character is news.
	const friend = $derived(friendGame.current?.settings?.players.find((player) => player?.playerIndex === friendGame.current!.playerIndex));
	const characterId = $derived(friend?.characterId), characterColor = $derived(friend?.characterColor);
	const players = $derived.by(() => {
		if (early?.names[1]) return matchPlayers(early.names, me.current, undefined);
		if (early) return running.current.length ? inGame : matchPlayers(early.names, me.current, undefined).slice(0, 1);
		if (!match) return running.current;
		if (twoHere) return matchPlayers(now.current!.names, inGame[0], inGame[1]);
		return shows.game ? inGame : matchPlayers(now.current!.names, me.current, { characterId, characterColor });
	});
	return {
		get players() { return players; },
		get games() { return match ? [] : games.current; },
		get match() { return match; },
	};
}

/** The board: for all its elements. */
export const provideSceneSides = (scene: () => Scene | undefined): void => void setContext(KEY, sidesOf(scene));

export const getSceneSides = (): SceneSides => getContext<SceneSides | undefined>(KEY) ?? sidesOf(() => undefined);
