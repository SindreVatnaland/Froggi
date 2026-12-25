<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import TextElement from '$lib/components/obs/overlays/element/TextElement.svelte';
	import type { MatchStats } from '$lib/models/types/slippiData';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		playerIndex: number;
		stats: MatchStats;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		playerIndex,
		stats
	}: Props = $props();

	let overall = $derived(stats?.overall?.find((o) => o.playerIndex === playerIndex));
</script>

{#if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallBeneficialTradeCount}
	<TextElement {style} {dataItem}>
		{![overall?.beneficialTradeRatio.count, playerIndex].some(
			(e) => e === undefined || e === null,
		)
			? overall?.beneficialTradeRatio.count
			: defaultPreview
			? `${24 + playerIndex * 4}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallBeneficialTradeRatio}
	<TextElement {style} {dataItem}>
		{![overall?.beneficialTradeRatio.ratio, playerIndex].some(
			(e) => e === undefined || e === null,
		)
			? (overall?.beneficialTradeRatio?.ratio ?? 0) * 100
			: defaultPreview
			? `${(75 + playerIndex * 11.2).toFixed(1)}`
			: '0'}%
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallCounterHitCount}
	<TextElement {style} {dataItem}>
		{![overall?.counterHitRatio?.count, playerIndex].some((e) => e === undefined || e === null)
			? overall?.counterHitRatio.count
			: defaultPreview
			? `${30 + playerIndex * 4}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallCounterHitRatio}
	<TextElement {style} {dataItem}>
		{![overall?.counterHitRatio.ratio, playerIndex].some((e) => e === undefined || e === null)
			? (overall?.counterHitRatio.ratio ?? 0) * 100
			: defaultPreview
			? `${60 + playerIndex * 9}`
			: '0.0'}%
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallDamageTotal}
	<TextElement {style} {dataItem}>
		{![overall?.totalDamage, playerIndex].some((e) => e === undefined || e === null)
			? overall?.totalDamage.toFixed(1)
			: defaultPreview
			? `${(1081.5 + playerIndex * 162.2).toFixed(1)}`
			: '0.0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallOpeningsTotal}
	<TextElement {style} {dataItem}>
		{![overall?.openingsPerKill?.total, playerIndex].some((e) => e === undefined || e === null)
			? overall?.openingsPerKill.total
			: defaultPreview
			? `${81 + playerIndex * 12}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallDamagePerOpening}
	<TextElement {style} {dataItem}>
		{![overall?.damagePerOpening.ratio, playerIndex].some((e) => e === undefined || e === null)
			? overall?.damagePerOpening.ratio?.toFixed(1)
			: defaultPreview
			? `${(15.6 + playerIndex * 2.3).toFixed(1)}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallOpeningsPerKill}
	<TextElement {style} {dataItem}>
		{![overall?.openingsPerKill.count, playerIndex].some((e) => e === undefined || e === null)
			? overall?.openingsPerKill.count.toFixed(1) ?? '0.0'
			: defaultPreview
			? `${(6.7 + playerIndex * 1).toFixed(1)}`
			: '0.0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallDigitalInputsTotal}
	<TextElement {style} {dataItem}>
		{overall?.digitalInputsPerMinute.total !== undefined
			? overall?.digitalInputsPerMinute.total
			: defaultPreview
			? `${2835 + playerIndex * 425}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallDigitalInputsPerMinute}
	<TextElement {style} {dataItem}>
		{overall?.digitalInputsPerMinute.count !== undefined
			? overall?.digitalInputsPerMinute.count.toFixed(0)
			: defaultPreview
			? `${(315 + playerIndex * 47.2).toFixed(1)}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallDigitalInputsPerSecond}
	<TextElement {style} {dataItem}>
		{overall?.digitalInputsPerMinute.count !== undefined
			? ((overall?.digitalInputsPerMinute?.count ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(5.25 + playerIndex / 60).toFixed(2)}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallInputsTotal}
	<TextElement {style} {dataItem}>
		{![overall?.inputsPerMinute.total, playerIndex].some((e) => e === undefined || e === null)
			? overall?.inputsPerMinute.total
			: defaultPreview
			? `${3600 + playerIndex * 540}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallInputsPerMinute}
	<TextElement {style} {dataItem}>
		{![overall?.inputsPerMinute.count, playerIndex].some((e) => e === undefined || e === null)
			? overall?.inputsPerMinute.count.toFixed(0)
			: defaultPreview
			? `${400 + playerIndex * 60}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallInputsPerSecond}
	<TextElement {style} {dataItem}>
		{![overall?.inputsPerMinute.count, playerIndex].some((e) => e === undefined || e === null)
			? ((overall?.inputsPerMinute.count ?? 0) / 60).toFixed(2)
			: defaultPreview
			? `${(6.67 + playerIndex / 60).toFixed(2)}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallNeutralWinsCount}
	<TextElement {style} {dataItem}>
		{![overall?.neutralWinRatio.count, playerIndex].some((e) => e === undefined || e === null)
			? overall?.neutralWinRatio.count
			: defaultPreview
			? `${54 + playerIndex * 8}`
			: '0'}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.PostGameMatchPlayer2OverallNeutralWinsRatio}
	<TextElement {style} {dataItem}>
		{![overall?.neutralWinRatio.ratio, playerIndex].some((e) => e === undefined || e === null)
			? (overall?.neutralWinRatio?.ratio ?? 0 * 100).toFixed(1)
			: defaultPreview
			? `${(56.0 + playerIndex).toFixed(1)}`
			: '0'}%
	</TextElement>
{/if}
