<script lang="ts">
	import { shownGame } from '$lib/utils/gamePredicates';
	import { shownPlayers } from '$lib/utils/sides';
	import { playersForSlot, scoreForSlot } from '$lib/utils/teams';
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import TextElement from '$lib/components/obs/overlays/element/TextElement.svelte';
	import GameStage from '../../element/GameStage.svelte';
	import { Stage } from '$lib/models/constants/stageData';
	import CharacterIcon from '../../element/CharacterIcon.svelte';
	import CharacterRender from '../../element/CharacterRender.svelte';
	import { Character } from '$lib/models/enum';
	import type { GameStats } from '$lib/models/types/slippiData';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		recentGames: GameStats[];
	}

	let {
		dataItem,
		defaultPreview,
		style,
		recentGames
	}: Props = $props();

	let game = $derived(recentGames.at(shownGame(recentGames, 5)));
	let [player1, player2] = $derived(game ? playersForSlot(shownPlayers(game), dataItem?.data?.playerSlot) : []);
	let score = $derived(scoreForSlot(game?.score, dataItem?.data?.playerSlot));
</script>

{#if dataItem?.elementId === CustomElement.CurrentSetGame5Stage}
	<GameStage
		{style}
		{dataItem}
		{defaultPreview}
		stageId={game?.settings?.stageId}
		fallbackStageId={Stage.FINAL_DESTINATION}
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player1Score}
	<TextElement {style} {dataItem}>
		{score[0] || (defaultPreview ? 3 : 0)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player2Score}
	<TextElement {style} {dataItem}>
		{score[1] || (defaultPreview ? 2 : 0)}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player1CharacterIcon}
	<CharacterIcon
		{style}
		{dataItem}
		player={player1}
		{defaultPreview}
		defaultPreviewId={Character.Fox}
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player2CharacterIcon}
	<CharacterIcon
		{style}
		{dataItem}
		player={player2}
		{defaultPreview}
		defaultPreviewId={Character.Falco}
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player1CharacterRenderLeft}
	<CharacterRender
		{style}
		{dataItem}
		player={player1}
		{defaultPreview}
		defaultPreviewId={Character.Ganondorf}
		direction="left"
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player1CharacterRenderRight}
	<CharacterRender
		{style}
		{dataItem}
		player={player1}
		{defaultPreview}
		defaultPreviewId={Character.Ganondorf}
		direction="right"
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player2CharacterRenderLeft}
	<CharacterRender
		{style}
		{dataItem}
		player={player2}
		{defaultPreview}
		defaultPreviewId={Character.Falcon}
		direction="left"
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player2CharacterRenderRight}
	<CharacterRender
		{style}
		{dataItem}
		player={player2}
		{defaultPreview}
		defaultPreviewId={Character.Falcon}
		direction="right"
	/>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player1StocksRemaining}
	<TextElement {style} {dataItem}>
		{game
			? game?.lastFrame?.players?.[player1?.playerIndex ?? 0]?.post
					.stocksRemaining
			: defaultPreview
			? `1`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.CurrentSetGame5Player2StocksRemaining}
	<TextElement {style} {dataItem}>
		{game
			? game?.lastFrame?.players?.[player2?.playerIndex ?? 1]?.post
					.stocksRemaining
			: defaultPreview
			? `0`
			: '0'}
	</TextElement>
{/if}
