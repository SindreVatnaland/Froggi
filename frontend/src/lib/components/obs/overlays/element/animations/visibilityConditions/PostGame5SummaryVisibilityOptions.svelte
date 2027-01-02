<script lang="ts" module>
	import {
		type SelectedVisibilityCondition,
		VisibilityOption,
		VisibilityToggle,
	} from '$lib/models/types/animationOption';
	import { gameWinnerSlot, getWinnerIndex, shownGame } from '$lib/utils/gamePredicates';
	import { sidesOf } from '$lib/utils/sides';

	import type { GameStats, Player } from '$lib/models/types/slippiData';

	export const postGame5SummaryVisibilityOption = (
		option: SelectedVisibilityCondition,
		players: Player[],
		player: Player | undefined,
		recentGames: GameStats[],
	) => {
		const gameIndex = shownGame(recentGames, 5);
		const game = recentGames.at(gameIndex);

		const winnerIndex = getWinnerIndex(game);
		// Of that game: who sits on which port can change from game to game.
		const [port1, port2] = game ? sidesOf(game).map(([first]) => first?.playerIndex) : [];
		const ownPort = (player?.connectCode && game?.settings?.players.find((p) => p?.connectCode === player.connectCode)?.playerIndex) ?? player?.playerIndex;

		if (option[VisibilityOption.PostGame5SummaryCompleted] === VisibilityToggle.True)
			if (game) return true;
		if (option[VisibilityOption.PostGame5SummaryCompleted] === VisibilityToggle.False)
			if (!game) return true;
		if (option[VisibilityOption.PostGame5SummaryCurrentPlayerWin] === VisibilityToggle.True)
			if (winnerIndex !== undefined && winnerIndex === ownPort) return true;
		if (option[VisibilityOption.PostGame5SummaryCurrentPlayerWin] === VisibilityToggle.False)
			if (game && winnerIndex !== ownPort) return true;
		// Player 1 / Player 2 = the set's sides (from the stored set score of that game).
		const winnerSlot = gameWinnerSlot(recentGames, gameIndex);
		if (option[VisibilityOption.PostGame5SummaryPlayer1Win] === VisibilityToggle.True) if (winnerSlot === 0) return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Win] === VisibilityToggle.False) if (game && winnerSlot !== 0) return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Win] === VisibilityToggle.True) if (winnerSlot === 1) return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Win] === VisibilityToggle.False) if (game && winnerSlot !== 1) return true;

		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock1] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) >= 1
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock1] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) < 1
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock2] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) >= 2
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock2] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) < 2
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock3] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) >= 3
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock3] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) < 3
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock4] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) >= 4
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer1Stock4] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port1 ?? -1]?.post
					.stocksRemaining ?? 0) < 4
			)
				return true;

		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock1] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) >= 1
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock1] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) < 1
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock2] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) >= 2
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock2] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) < 2
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock3] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) >= 3
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock3] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) < 3
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock4] === VisibilityToggle.True)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) >= 4
			)
				return true;
		if (option[VisibilityOption.PostGame5SummaryPlayer2Stock4] === VisibilityToggle.False)
			if (
				(game?.lastFrame?.players?.[port2 ?? -1]?.post
					.stocksRemaining ?? 0) < 4
			)
				return true;

		return false;
	};
</script>
