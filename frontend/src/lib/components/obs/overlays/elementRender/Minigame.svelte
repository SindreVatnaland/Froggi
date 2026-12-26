<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { minigame } from '$lib/utils/store.svelte';
	import ProgressBar from '../element/ProgressBar.svelte';
	import TextElement from '../element/TextElement.svelte';
	import FriendLiveGame from './FriendLiveGame.svelte';

	/** The same for Bingo and Iron Man: my friend's running game, and how far each of us is in this round. Player 1 = you,
	 *  Player 2 = your friend (nothing alone). */
	interface Props {
		dataItem: GridContentItem;
		preview: boolean;
		style: GridContentItemStyle;
	}

	let { dataItem, preview, style }: Props = $props();

	let id = $derived(dataItem.elementId);
	let isTheirs = $derived(id === CustomElement.MinigamePlayer2Progress || id === CustomElement.MinigamePlayer2ProgressBar);
	/** The editor and previews show a sample while nothing is played. */
	let progress = $derived($minigame?.progress ?? (preview ? { mine: 4, theirs: 2, goal: 5 } : null));
	let done = $derived(isTheirs ? progress?.theirs : progress?.mine);
</script>

{#if id === CustomElement.MinigameFriendLiveGame}
	<FriendLiveGame {dataItem} {preview} {style} />
{:else if progress && done != null}
	{#if id === CustomElement.MinigamePlayer1ProgressBar || id === CustomElement.MinigamePlayer2ProgressBar}
		<ProgressBar {style} {done} goal={progress.goal} theirs={isTheirs} />
	{:else}
		<TextElement {style} {dataItem}>{id === CustomElement.MinigameGoal ? progress.goal : done}</TextElement>
	{/if}
{/if}
