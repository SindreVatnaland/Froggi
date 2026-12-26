<script lang="ts">
	import SelectOption from './SelectVisibilityOption.svelte';
	import { VisibilityOption, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';

	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
		onselect: (value: VisibilityOption) => void;
	}

	let { selectedVisibilityOption = $bindable(), onselect }: Props = $props();

	const options: [VisibilityOption, string?][] = [
		[VisibilityOption.BingoActive, 'Also after someone has won, until you stop it'],
		[VisibilityOption.IronManActive, 'Also after someone has won, until you stop it'],
		[VisibilityOption.MinigameAlone],
		[VisibilityOption.MinigameFriend],
		[VisibilityOption.MinigameFriendPlaying],
		[VisibilityOption.MinigameMoreRounds],
		[VisibilityOption.PostGamePlayer1Win, 'In a match against a friend: the round'],
		[VisibilityOption.PostGamePlayer2Win, 'In a match against a friend: the round'],
		[VisibilityOption.IronManModeStandard],
		[VisibilityOption.IronManModeFullRoster],
		[VisibilityOption.IronManModeChallenge],
		[VisibilityOption.IronManPlayer1Won],
		[VisibilityOption.IronManPlayer2Won],
		[VisibilityOption.IronManCarryOverPending, 'The winner is losing stocks to start with what they had left'],
	];
</script>

<div class="flex flex-col gap-2">
	{#each options as [value, description] (value)}
		<SelectOption {description} {value} selected={selectedVisibilityOption[value]} {onselect} />
	{/each}
</div>
