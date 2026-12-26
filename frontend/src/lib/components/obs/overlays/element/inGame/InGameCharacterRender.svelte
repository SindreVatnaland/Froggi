<script lang="ts">
	import { findSettingsPlayer } from '$lib/utils/gamePredicates';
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
		direction: 'left' | 'right';
	}

	let {
		dataItem,
		player,
		preview = false,
		style,
		defaultPreviewId,
		direction
	}: Props = $props();

	let postFrame = $derived($gameFrame?.players?.[player?.playerIndex ?? 0]?.post);

	let characterId = $derived(preview
		? defaultPreviewId
		: CHARACTERS_INTERNAL_EXTERNAL[postFrame?.internalCharacterId ?? -1] ?? (player ? player.characterId : 0));
	let characterColorId = $derived(preview
		? 0
		: (findSettingsPlayer($gameSettings?.players, player?.playerIndex ?? 0) ?? player)?.characterColor ?? 0);

	let div: HTMLElement = $state()!;
</script>

{#if !isNil(characterId)}
	<div
		class={`w-full h-full ${style.classValue} flex`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; justify-content: center`}
		bind:this={div}
	>
		{#if div}
			<img
			use:colorOverlay={dataItem?.data.colorOverlay}
				class="h-full"
				style={`object-fit: cover; object-position: ${
					direction === 'left' ? 100 : 0
				}% 0;  height: ${div?.clientHeight}px;
		${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''};`}
				src={`/image/characters/${characterId}/${characterColorId}/vs-${direction}.png`}
				alt="custom"
			/>
		{/if}
	</div>
{/if}
