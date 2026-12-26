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

{#if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallBeneficialTradeCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.beneficialTradeRatio.count, playerIndex].some(isNil)
			? playerOverall?.beneficialTradeRatio.count
			: defaultPreview
			? `${9 + playerIndex * 1}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallBeneficialTradeRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.beneficialTradeRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.beneficialTradeRatio?.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${(75 + playerIndex * 11.2).toFixed(1)}`
			: '–'}{[playerOverall?.beneficialTradeRatio.ratio, playerIndex].some(isNil) && !defaultPreview ? '' : '%'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallCounterHitCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.counterHitRatio?.count, playerIndex].some(isNil)
			? playerOverall?.counterHitRatio.count
			: defaultPreview
			? `${10 + playerIndex * 2}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallCounterHitRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.counterHitRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.counterHitRatio.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${60 + playerIndex * 9}`
			: '0.0'}%
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallDamageTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.totalDamage, playerIndex].some(isNil)
			? playerOverall?.totalDamage.toFixed(1)
			: defaultPreview
			? `${(360.5 + playerIndex * 54.1).toFixed(1)}`
			: '0.0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallOpeningsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.openingsPerKill?.count, playerIndex].some(isNil)
			? playerOverall?.openingsPerKill.count
			: defaultPreview
			? `${27 + playerIndex * 4}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallDamagePerOpening}
	<TextElement {style} {dataItem}>
		{![playerOverall?.damagePerOpening.ratio, playerIndex].some(isNil)
			? playerOverall?.damagePerOpening.ratio?.toFixed(1)
			: defaultPreview
			? `${(15.6 + playerIndex * 2.3).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallOpeningsPerKill}
	<TextElement {style} {dataItem}>
		{![playerOverall?.openingsPerKill.ratio, playerIndex].some(isNil)
			? playerOverall?.openingsPerKill.ratio?.toFixed(1)
			: defaultPreview
			? `${(6.7 + playerIndex * 1).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallDigitalInputsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.count, playerIndex].includes(undefined)
			? playerOverall?.digitalInputsPerMinute.count
			: defaultPreview
			? `${945 + playerIndex * 142}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallDigitalInputsPerMinute}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.ratio, playerIndex].includes(undefined)
			? (playerOverall?.digitalInputsPerMinute.ratio ?? 0).toFixed(0)
			: defaultPreview
			? `${(315 + playerIndex * 47.2).toFixed(1)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallDigitalInputsPerSecond}
	<TextElement {style} {dataItem}>
		{![playerOverall?.digitalInputsPerMinute.ratio, playerIndex].includes(undefined)
			? ((playerOverall?.digitalInputsPerMinute?.ratio ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(5.25 + playerIndex / 60).toFixed(2)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallInputsTotal}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.count, playerIndex].some(isNil)
			? playerOverall?.inputsPerMinute.count
			: defaultPreview
			? `${1200 + playerIndex * 180}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallInputsPerMinute}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.ratio, playerIndex].some(isNil)
			? (playerOverall?.inputsPerMinute.ratio ?? 0).toFixed(0)
			: defaultPreview
			? `${400 + playerIndex * 60}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallInputsPerSecond}
	<TextElement {style} {dataItem}>
		{![playerOverall?.inputsPerMinute.ratio, playerIndex].some(isNil)
			? ((playerOverall?.inputsPerMinute.ratio ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(6.67 + playerIndex / 60).toFixed(2)}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallNeutralWinsCount}
	<TextElement {style} {dataItem}>
		{![playerOverall?.neutralWinRatio.count, playerIndex].some(isNil)
			? playerOverall?.neutralWinRatio.count
			: defaultPreview
			? `${18 + playerIndex * 3}`
			: '–'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallNeutralWinsRatio}
	<TextElement {style} {dataItem}>
		{![playerOverall?.neutralWinRatio.ratio, playerIndex].some(isNil)
			? ((playerOverall?.neutralWinRatio?.ratio ?? 0) * 100).toFixed(1)
			: defaultPreview
			? `${(56 + playerIndex * 8.4).toFixed(1)}`
			: '–'}{[playerOverall?.neutralWinRatio.ratio, playerIndex].some(isNil) && !defaultPreview ? '' : '%'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameCurrentPlayerOverallStocksRemaining}
	<TextElement {style} {dataItem}>
		{lastStock
			? lastStock.count - (isNil(lastStock.endFrame) ? 0 : 1)
			: defaultPreview
			? `${2 + playerIndex * 1}`
			: '–'}
	</TextElement>
{/if}
