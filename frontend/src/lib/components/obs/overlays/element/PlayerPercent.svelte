<script lang="ts">
	import { percentColor } from '$lib/utils/percentColor';

	import TextFitMulti from '$lib/components/TextFitMulti.svelte';
	import { InGameState } from '$lib/models/enum';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Player } from '$lib/models/types/slippiData';
	import { gameFrame, gameState } from '$lib/utils/store.svelte';

	interface Props {
		dataItem: GridContentItem;
		defaultPreview: boolean;
		style: GridContentItemStyle;
		player: Player | undefined;
		numberOfDecimals: number;
		/** Just the number, no % (the "Percent Number" elements). */
		raw?: boolean;
	}

	let {
		dataItem,
		defaultPreview,
		style,
		player,
		numberOfDecimals,
		raw = false
	}: Props = $props();

	let isInGame = $derived($gameState && [InGameState.Paused, InGameState.Running].includes($gameState));

	let frame = $derived($gameFrame?.players?.[player?.playerIndex ?? -1]?.post);

	let framePercent = $derived(frame && isInGame ? Math.floor(frame.percent ?? 0).toFixed() : '0');

	let decimals =
		$derived(numberOfDecimals && isInGame
			? frame?.percent?.toFixed(numberOfDecimals).split('.').at(1) ?? '0'
			: '0');

	let percentageColor = $derived(percentColor(dataItem.data.percent, parseInt(framePercent)));
</script>

{#key framePercent}
	<div class="w-full h-full relative">
		{#if isInGame || defaultPreview}
			<div class={`w-full h-full absolute`}>
				<TextFitMulti
					class={`h-full justify-end`}
					style={`${style.cssValue}; ${dataItem?.data.advancedStyling}; color: ${percentageColor}; ${style.textStroke}`}
					maxFont={1000}
				>
					{#if raw}
						<span>{`${defaultPreview ? 300 : framePercent}`}</span>
					{:else if !numberOfDecimals}
						<span class="mr-[.3em]">
							{`${defaultPreview ? 300 : framePercent}`}
							<span class="text-[80%] mx-[-.2em]">%</span>
						</span>
					{/if}
					{#if numberOfDecimals}
						<span class="mr-[.4em]">
							{`${defaultPreview ? 300 : framePercent}`}
							<span class="text-[55%] mx-[-.5em]">
								{`${`.${defaultPreview ? 0 : decimals}`}%`}
							</span>
						</span>
					{/if}
				</TextFitMulti>
			</div>
		{/if}
	</div>
{/key}
