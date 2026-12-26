<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import { CHARACTERS_INTERNAL_EXTERNAL } from '$lib/models/constants/characterData';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Player } from '$lib/models/types/slippiData';
	import { gameFrame, gameSettings } from '$lib/utils/store.svelte';
	import { isNil } from 'lodash';

	interface Props {
		dataItem: GridContentItem;
		player: Player | undefined;
		preview?: boolean;
		style: GridContentItemStyle;
		defaultPreviewId: number;
	}

	let {
		dataItem,
		player,
		preview = false,
		style,
		defaultPreviewId
	}: Props = $props();

	let postFrame = $derived($gameFrame?.players?.[player?.playerIndex ?? 0]?.post);

	let characterId = $derived(preview
		? defaultPreviewId
		: CHARACTERS_INTERNAL_EXTERNAL[postFrame?.internalCharacterId ?? -1] ?? (player ? player.characterId : 0));
	let characterColorId = $derived(preview
		? 0
		: player?.characterColor ?? 0);
</script>

{#key $gameSettings}
	{#if !isNil(characterId)}
		<div
			class={`w-full h-full flex ${style.classValue}`}
			style={`${style.cssValue}; ${
				dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
			}; `}
		>
			<img
			use:colorOverlay={dataItem?.data.colorOverlay}
				class="h-full w-full aspect-video"
				style={`object-fit: ${dataItem?.data.image.objectFit ?? 'contain'};
			${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''};`}
				src={`/image/characters/${characterId}/${characterColorId}/stock.png`}
				alt="custom"
			/>
		</div>
	{/if}
{/key}
