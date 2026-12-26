<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import TextElement from '$lib/components/obs/overlays/element/TextElement.svelte';
	import { isNil } from 'lodash';
	import type { StatsType } from '../../../../../models/types/slippiTypes';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		playerIndex: number;
		stats: StatsType | null | undefined;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		playerIndex,
		stats
	}: Props = $props();

	let playerOverall = $derived(stats?.overall?.find((o) => o.playerIndex === playerIndex));
	let lastStock = $derived(stats?.stocks.filter((stock) => stock.playerIndex === playerIndex).at(-1));
</script>

{#if dataItem?.elementId === CustomElement.PostGamePlayer1OverallBeneficialTradeCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.beneficialTradeRatio.count, playerIndex].some(isNil)
			? playerOverall?.beneficialTradeRatio.count
			: defaultPreview
			? `${9 + playerIndex * 1}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallBeneficialTradeRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.beneficialTradeRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.beneficialTradeRatio?.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${(75 + playerIndex * 11.2).toFixed(1)}`
			: '–'}{[playerOverall?.beneficialTradeRatio.ratio, playerIndex].some(isNil) && !defaultPreview ? '' : '%'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallCounterHitCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.counterHitRatio?.count, playerIndex].some(isNil)
			? playerOverall?.counterHitRatio.count
			: defaultPreview
			? `${10 + playerIndex * 2}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallCounterHitRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.counterHitRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.counterHitRatio.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${60 + playerIndex * 9}`
			: '0.0'}%
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallDamageTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.totalDamage, playerIndex].some(isNil)
			? playerOverall?.totalDamage.toFixed(1)
			: defaultPreview
			? `${(360.5 + playerIndex * 54.1).toFixed(1)}`
			: '0.0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallOpeningsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.openingsPerKill?.count, playerIndex].some(isNil)
			? playerOverall?.openingsPerKill.count
			: defaultPreview
			? `${27 + playerIndex * 4}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallDamagePerOpening}
	<TextElement {style} {dataItem}>
		{![playerOverall?.damagePerOpening.ratio, playerIndex].some(isNil)
			? playerOverall?.damagePerOpening.ratio?.toFixed(1)
			: defaultPreview
			? `${(15.6 + playerIndex * 2.3).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallOpeningsPerKill}
	<TextElement {style} {dataItem}>
		{![playerOverall?.openingsPerKill.ratio, playerIndex].some(isNil)
			? playerOverall?.openingsPerKill.ratio?.toFixed(1)
			: defaultPreview
			? `${(6.7 + playerIndex * 1).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallDigitalInputsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.count, playerIndex].includes(undefined)
			? playerOverall?.digitalInputsPerMinute.count
			: defaultPreview
			? `${945 + playerIndex * 142}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallDigitalInputsPerMinute}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.ratio, playerIndex].includes(undefined)
			? (playerOverall?.digitalInputsPerMinute.ratio ?? 0).toFixed(0)
			: defaultPreview
			? `${(315 + playerIndex * 47.2).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallDigitalInputsPerSecond}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.ratio, playerIndex].includes(undefined)
			? ((playerOverall?.digitalInputsPerMinute?.ratio ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(5.25 + playerIndex / 60).toFixed(2)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallInputsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.count, playerIndex].some(isNil)
			? playerOverall?.inputsPerMinute.count
			: defaultPreview
			? `${1200 + playerIndex * 180}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallInputsPerMinute}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.ratio, playerIndex].some(isNil)
			? (playerOverall?.inputsPerMinute.ratio ?? 0).toFixed(0)
			: defaultPreview
			? `${400 + playerIndex * 60}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallInputsPerSecond}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.ratio, playerIndex].some(isNil)
			? ((playerOverall?.inputsPerMinute.ratio ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(6.67 + playerIndex / 60).toFixed(2)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallNeutralWinsCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.neutralWinRatio.count, playerIndex].some(isNil)
			? playerOverall?.neutralWinRatio.count
			: defaultPreview
			? `${18 + playerIndex * 3}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallNeutralWinsRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.neutralWinRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.neutralWinRatio?.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${(56 + playerIndex * 8.4).toFixed(1)}`
			: '–'}{[playerOverall?.neutralWinRatio.ratio, playerIndex].some(isNil) && !defaultPreview ? '' : '%'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGamePlayer1OverallStocksRemaining}
	<TextElement {style} {dataItem}>
		{lastStock
			? lastStock.count - (isNil(lastStock.endFrame) ? 0 : 1)
			: defaultPreview
			? `${2 + playerIndex * 1}`
			: '–'}
	</TextElement>
{/if}
