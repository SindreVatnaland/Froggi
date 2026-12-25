<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { BestOf } from '$lib/models/enum';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { GameStartTypeExtended, Player } from '$lib/models/types/slippiData';
	import TextElement from '../../element/TextElement.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		currentPlayers: Player[];
		gameScore: number[];
		gameSettings: GameStartTypeExtended;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		currentPlayers,
		gameScore,
		gameSettings
	}: Props = $props();

	let bestOf = $derived(gameSettings?.matchInfo?.bestOf ?? BestOf.BestOf3);
	let player1Tag = $derived(currentPlayers.at(0)?.displayName ?? '');
	let player2Tag = $derived(currentPlayers.at(1)?.displayName ?? '');
	let player1Score = $derived(gameScore.at(0) ?? 0);
	let player2Score = $derived(gameScore.at(1) ?? 0);
</script>

{#if dataItem?.elementId === CustomElement.MatchBestOf}
	<TextElement {style} {dataItem}>
		{defaultPreview ? BestOf.BestOf3 : bestOf ?? BestOf.BestOf3}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.MatchPlayer1Tag}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Player1' : player1Tag ?? 'Player1'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.MatchPlayer2Tag}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 'Player2' : player2Tag ?? 'Player2'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.MatchPlayer1Score}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 2 : player1Score ?? 0}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.MatchPlayer2Score}
	<TextElement {style} {dataItem}>
		{defaultPreview ? 1 : player2Score ?? 0}
	</TextElement>
{/if}
