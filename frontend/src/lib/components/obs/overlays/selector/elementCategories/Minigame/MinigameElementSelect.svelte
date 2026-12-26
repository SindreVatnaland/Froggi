<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();

	// The same for Bingo and Iron Man. The names, the rounds and the length are a set's own elements.
	const options: [CustomElement, string, string][] = [
		[CustomElement.MatchPlayer1Tag, 'Player 1 name', 'You'],
		[CustomElement.MatchPlayer2Tag, 'Player 2 name', 'Your friend, or who you play when you are alone'],
		[CustomElement.CurrentSetGameRecentPlayer1Score, 'Player 1 rounds won', 'In a match against a friend'],
		[CustomElement.CurrentSetGameRecentPlayer2Score, 'Player 2 rounds won', 'In a match against a friend'],
		[CustomElement.MatchBestOf, 'Best of', '1, 3 or 5 rounds'],
		[CustomElement.MinigameFriendLiveGame, "Friend's live game", 'The game your friend plays now, as a simple drawing. Empty between their games.'],
		[CustomElement.MinigamePlayer1Progress, 'Player 1 progress', 'Your tiles, lines or characters in this round'],
		[CustomElement.MinigamePlayer2Progress, 'Player 2 progress', "Your friend's. Empty when you play alone."],
		[CustomElement.MinigameGoal, 'Round goal', 'How many of them win the round'],
		[CustomElement.MinigamePlayer1ProgressBar, 'Player 1 progress bar', 'Full when the round is won'],
		[CustomElement.MinigamePlayer2ProgressBar, 'Player 2 progress bar', "Your friend's. Empty when you play alone."],
	];
</script>

<div class="flex flex-col gap-2">
	{#each options as [value, name, description] (value)}
		<SelectOption {value} {description} {onselect}>{name}</SelectOption>
	{/each}
</div>
