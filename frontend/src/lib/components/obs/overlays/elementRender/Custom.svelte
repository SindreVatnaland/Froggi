<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import { page } from '$app/stores';
	import { CustomElement } from '$lib/models/constants/customElement';
	import { COL } from '$lib/models/const';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { flowTexts, isElectron, urls } from '$lib/utils/store.svelte';
	import TextElement from '../element/TextElement.svelte';
	import NonInteractiveIFrame from '../preview/NonInteractiveIFrame.svelte';
	import { textKey } from '$lib/utils/highlightReel';
	import { isVideoFile } from '$lib/utils/overlayAssets';

	export let dataItem: GridContentItem;
	export let style: GridContentItemStyle;
	export let defaultPreview = false;

	export let overlayId: string | undefined = $page.params.overlay;

	$: name = textKey(dataItem?.data.text?.key);
	// In the editor its name stands in for a text no flow wrote yet.
	$: flowText = $flowTexts[name] || dataItem?.data.string || (defaultPreview ? name : '');
	$: url = $isElectron ? $urls?.localResource : $urls?.externalResource;
</script>

{#if dataItem?.elementId === CustomElement.CustomString}
	<TextElement {style} {dataItem}>
		{dataItem?.data.string}
	</TextElement>
{:else if dataItem?.elementId === CustomElement.FlowText}
	<!-- Any length: each text is fitted anew. -->
	{#key flowText}
		<TextElement {style} {dataItem}>{flowText}</TextElement>
	{/key}
{:else if dataItem?.elementId === CustomElement.CustomBox}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	/>
{:else if dataItem?.elementId === CustomElement.CustomImage}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	>
		{#if isVideoFile(dataItem?.data.image.name)}
			<!-- Videos loop silently, like an animated image (OBS browser sources can't take audio from here anyway). -->
			<video
				class="w-full h-full"
				style={`object-fit: ${dataItem?.data.image.objectFit ?? 'contain'};
						${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''};`}
				src={`${url}/public/custom/${overlayId}/image/${encodeURI(dataItem?.data.image.name ?? '')}`}
				autoplay
				muted
				loop
				playsinline
				disablepictureinpicture
			/>
		{:else}
			<img
				use:colorOverlay={dataItem?.data.colorOverlay}
				class="w-full h-full"
				style={`object-fit: ${dataItem?.data.image.objectFit ?? 'contain'};
						${dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : ''};`}
				src={`${url}/public/custom/${overlayId}/image/${encodeURI(
					dataItem?.data.image.name ?? '',
				)}`}
				alt="custom"
			/>
		{/if}
	</div>
{:else if dataItem?.elementId === CustomElement.CustomBoxIframe}
	<NonInteractiveIFrame
		title={'Embed'}
		style={style.cssValue}
		class={style.classValue}
		src={dataItem.data.url ?? ''}
		isElement={true}
		box={dataItem[COL]}
		zoom={dataItem.data.zoom}
	/>
{/if}
