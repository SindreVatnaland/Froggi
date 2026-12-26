<script lang="ts" module>
	import {
		type SelectedVisibilityCondition,
		VisibilityOption,
		VisibilityToggle,
	} from '$lib/models/types/animationOption';
	import type { GameStats, Player } from '$lib/models/types/slippiData';
	import type { StrikeState } from '$lib/models/types/stageStriking';
	import type { MinigameMatch } from '$lib/models/types/minigame';
	import { getPlayerSlot, getWinnerSide } from '$lib/utils/gamePredicates';
	import { hasWonSet } from '$lib/utils/strikeStageStatus';

	export const postGameVisibilityOption = (
		option: SelectedVisibilityCondition,
		players: Player[],
		player: Player | undefined,
		gameStats: GameStats,
		strike: StrikeState | undefined,
		/** Bingo or Iron Man against a friend: Player 1 (I) and 2 win rounds, and the match. */
		match: MinigameMatch | null = null,
	) => {
		// The side that won, as the set's score counts it: in doubles the team. undefined = no game has ended yet, or nobody won.
		const winner = () => (gameStats?.gameEnd ? getWinnerSide(gameStats) : undefined);
		// Asked about the person who stands there now ("Swap sides" and a rematch the other way round turn the people, not the
		// game): by connect code, else by port.
		const seat = (who: Player | undefined) => gameStats.settings?.players?.find((p) => p?.connectCode && p.connectCode === who?.connectCode) ?? who;
		const won = (who: Player | undefined) => winner() !== undefined && winner() === getPlayerSlot(gameStats, seat(who)?.playerIndex);
		const asks = (is: VisibilityOption, yes: boolean) => option[is] === (yes ? VisibilityToggle.True : VisibilityToggle.False);

		if (asks(VisibilityOption.PostGameCurrentPlayerWin, won(player))) return true;
		if (asks(VisibilityOption.PostGamePlayer1Win, match ? match.roundWinner === 'local' : won(players?.at(0)))) return true;
		if (asks(VisibilityOption.PostGamePlayer2Win, match ? match.roundWinner === 'opponent' : won(players?.at(1)))) return true;
		if (asks(VisibilityOption.MatchPlayer1WonSet, match ? match.winner === 'local' : hasWonSet(1, strike, won(players?.at(0))))) return true;
		if (asks(VisibilityOption.MatchPlayer2WonSet, match ? match.winner === 'opponent' : hasWonSet(2, strike, won(players?.at(1))))) return true;

		if (option[VisibilityOption.PostGamePlayer1Stock1] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 1
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock1] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 1
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock2] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 2
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock2] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 2
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock3] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 3
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock3] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 3
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock4] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 4
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer1Stock4] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(0)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 4
			)
				return true;

		if (option[VisibilityOption.PostGamePlayer2Stock1] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 1
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock1] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 1
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock2] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 2
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock2] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 2
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock3] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 3
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock3] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 3
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock4] === VisibilityToggle.True)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) >= 4
			)
				return true;
		if (option[VisibilityOption.PostGamePlayer2Stock4] === VisibilityToggle.False)
			if (
				(gameStats.lastFrame?.players?.[players?.at(1)?.playerIndex ?? -1]?.post
					.stocksRemaining ?? 0) < 4
			)
				return true;

		return false;
	};
</script>
