<script lang="ts" context="module">
	import {
		SelectedVisibilityCondition,
		VisibilityOption,
		VisibilityToggle,
	} from '$lib/models/types/animationOption';
	import type { GameStats, Player } from '$lib/models/types/slippiData';
	import { getPlayerSlot, getWinnerSide } from '$lib/utils/gamePredicates';

	export const postGameVisibilityOption = (
		option: SelectedVisibilityCondition,
		players: Player[],
		player: Player | undefined,
		gameStats: GameStats,
	) => {
		// The side that won, as the set's score counts it: in doubles the team. undefined = no game has ended yet, or nobody won.
		const winner = () => (gameStats?.gameEnd ? getWinnerSide(gameStats) : undefined);
		// Asked about the person who stands there now ("Swap sides" and a rematch the other way round turn the people, not the
		// game): by connect code, else by port.
		const seat = (who: Player | undefined) => gameStats.settings?.players?.find((p) => p?.connectCode && p.connectCode === who?.connectCode) ?? who;
		const won = (who: Player | undefined) => winner() !== undefined && winner() === getPlayerSlot(gameStats, seat(who)?.playerIndex);
		const asks = (is: VisibilityOption, who: Player | undefined) =>
			(option[is] === VisibilityToggle.True && won(who)) || (option[is] === VisibilityToggle.False && !won(who));

		if (asks(VisibilityOption.PostGameCurrentPlayerWin, player)) return true;
		if (asks(VisibilityOption.PostGamePlayer1Win, players?.at(0))) return true;
		if (asks(VisibilityOption.PostGamePlayer2Win, players?.at(1))) return true;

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
