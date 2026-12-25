<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import type { Player } from '$lib/models/types/slippiData';
	import { isNil } from 'lodash';

	interface Props {
		dataItem: GridContentItem;
		player: Player | undefined;
		preview?: boolean;
		style: GridContentItemStyle;
		characterNumber: number;
		defaultPreviewId: number;
	}

	let {
		dataItem,
		player,
		preview = false,
		style,
		characterNumber,
		defaultPreviewId
	}: Props = $props();

	const getCharacterId = (): number | undefined => {
		if (preview) return defaultPreviewId;
		return player?.rank?.current?.characters.at(characterNumber)?.characterId;
	};

	let characterId: number | undefined = getCharacterId();
</script>

{#if !isNil(characterId)}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	>
		<img
			use:colorOverlay={dataItem?.data.colorOverlay}
			class="h-full aspect-video contain"
			style={`object-fit: ${dataItem?.data.image.objectFit ?? 'contain'}; ${
				dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''
			};`}
			src={`/image/characters/${characterId}/0/stock.png`}
			alt="custom"
		/>
	</div>
{/if}
