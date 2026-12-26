<script lang="ts" module>
	import {
		type SelectedVisibilityCondition,
		VisibilityOption,
		VisibilityToggle,
	} from '$lib/models/types/animationOption';
	import type { BingoSession } from '$lib/models/types/bingo';
	import type { IronManSession } from '$lib/models/types/ironman';
	import type { Minigame } from '$lib/models/types/minigame';

	/** Conditions about Bingo and Iron Man. Player 1 = this Froggi's player, Player 2 = the friend. */
	export const minigameVisibilityOption = (
		option: SelectedVisibilityCondition,
		bingo: BingoSession | null | undefined,
		ironMan: IronManSession | null | undefined,
		minigame: Minigame | null | undefined,
		friendPlays: boolean,
	): boolean => {
		// A match that is over leaves with its score as soon as somebody plays on.
		const now = minigame?.match && !minigame.onStream ? null : minigame;
		const conditions: [VisibilityOption, boolean][] = [
			[VisibilityOption.BingoActive, !!bingo],
			[VisibilityOption.MinigameAlone, !!now && now.names[1] === null],
			[VisibilityOption.MinigameFriend, !!now && now.names[1] !== null],
			[VisibilityOption.MinigameFriendPlaying, friendPlays],
			[VisibilityOption.MinigameMoreRounds, (now?.match?.bestOf ?? 1) > 1],
			[VisibilityOption.IronManActive, !!ironMan],
			[VisibilityOption.IronManModeStandard, ironMan?.settings.variant === 'standard'],
			[VisibilityOption.IronManModeFullRoster, ironMan?.settings.variant === 'full_roster'],
			[VisibilityOption.IronManModeChallenge, ironMan?.settings.variant === 'challenge'],
			[VisibilityOption.IronManPlayer1Won, ironMan?.winner === 'local'],
			[VisibilityOption.IronManPlayer2Won, ironMan?.winner === 'opponent'],
			[VisibilityOption.IronManCarryOverPending, (ironMan?.pendingCarryStocks ?? 0) > 0],
		];
		for (const [opt, cond] of conditions) {
			if (option[opt] === VisibilityToggle.True && cond) return true;
			if (option[opt] === VisibilityToggle.False && !cond) return true;
		}
		return false;
	};
</script>
