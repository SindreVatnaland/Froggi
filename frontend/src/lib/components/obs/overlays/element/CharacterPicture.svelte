<script lang="ts">
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { resolvePack } from '$lib/models/types/assetPack';
	import PackImage from '$lib/components/PackImage.svelte';
	import { assetPacks, isElectron, urls } from '$lib/utils/store.svelte';
	import { isNil } from 'lodash';

	/** A character as its element wants it: in the game, in one of the set's games, or one somebody plays a lot. Pack lookup: skin, skin 0, built-in. */
	interface Props {
		dataItem: GridContentItem;
		style: GridContentItemStyle;
		characterId: number | null | undefined;
		skinId?: number | null | undefined;
		/** The second of two teammates on the same character. */
		lighter?: boolean;
	}

	let { dataItem, style, characterId, skinId = 0, lighter = false }: Props = $props();

	let resourceBase = $derived(($isElectron ? $urls?.localResource : $urls?.externalResource) ?? '');
	let picture = $derived(isNil(characterId) ? undefined : resolvePack($assetPacks, dataItem.data.assetPack, characterId, skinId ?? 0, resourceBase));
</script>

{#if picture}
	<div
		class={`w-full h-full flex ${style.classValue}`}
		style={`${style.cssValue}; ${dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''}; `}
	>
		<PackImage
			{...picture}
			fit={dataItem?.data.image.objectFit ?? 'contain'}
			tint={dataItem?.data.colorOverlay}
			blur={style.blur}
			style={`${lighter ? 'filter: brightness(1.35) saturate(0.85);' : ''} ${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage ?? '' : ''}`}
		/>
	</div>
{/if}
