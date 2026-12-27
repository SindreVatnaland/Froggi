<script lang="ts">
	import { colorOverlay } from '$lib/utils/colorOverlay';
	import { page } from '$lib/utils/pageStore';
	import { CustomElement } from '$lib/models/constants/customElement';
	import { COL } from '$lib/models/const';
	import type { GridContentItem, GridContentItemStyle } from '$lib/models/types/overlay';
	import { flowTexts, isElectron, sharedValues, urls } from '$lib/utils/store.svelte';
	import TextElement from '../element/TextElement.svelte';
	import Blurred from '$lib/components/Blurred.svelte';
	import NonInteractiveIFrame from '../preview/NonInteractiveIFrame.svelte';
	import { textKey } from '$lib/utils/highlightReel';
	import { keyWords } from '$lib/components/flows/keyText';
	import { fillTemplate } from '$lib/utils/flowEngine';
	import { sharedTokens, withoutBraces } from '$lib/utils/sharedValues';
	import { isVideoFile } from '$lib/utils/overlayAssets';

	interface Props {
		dataItem: GridContentItem;
		style: GridContentItemStyle;
		defaultPreview?: boolean;
		overlayId?: string | undefined;
	}

	let {
		dataItem,
		style,
		defaultPreview = false,
		overlayId = $page.params.overlay
	}: Props = $props();

	let name = $derived(textKey(dataItem?.data.text?.key));
	// In the editor its name stands in for a text no flow wrote yet.
	let flowText = $derived($flowTexts[name] || dataItem?.data.string || (defaultPreview ? name : ''));
	/** "Peak: {{state.me.peakRating}}" with the values of now (Stream → Automation → Values). In the editor their names stand in for a text without any. */
	let text = $derived.by(() => {
		const written = dataItem?.data.string ?? '';
		return withoutBraces(fillTemplate(written, sharedTokens($sharedValues), '')) || (defaultPreview ? keyWords(written) : '');
	});
	let url = $derived($isElectron ? $urls?.localResource : $urls?.externalResource);
	let imageCss = $derived(dataItem?.data.advancedStyling ? dataItem?.data.css.customImage : '');
	let fit = $derived(dataItem?.data.image.objectFit ?? 'contain');
	/** Its file is missing or no picture: on stream nothing is there then, and not the sign of a broken one. */
	let broken = $state(false);
</script>

{#if dataItem?.elementId === CustomElement.CustomString}
	<!-- Any length: each text is fitted anew. -->
	{#key text}
		<TextElement {style} {dataItem}>{text}</TextElement>
	{/key}
{:else if dataItem?.elementId === CustomElement.FlowText}
	{#key flowText}
		<TextElement {style} {dataItem}>{flowText}</TextElement>
	{/key}
{:else if dataItem?.elementId === CustomElement.CustomBox}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	></div>
{:else if dataItem?.elementId === CustomElement.CustomImage}
	<div
		class={`w-full h-full ${style.classValue}`}
		style={`${style.cssValue}; ${
			dataItem?.data.advancedStyling ? dataItem?.data.css.customBox : ''
		}; `}
	>
		{#if dataItem.data.image.name}
			<!-- Own CSS may have put the picture anywhere in its box. -->
			<Blurred blur={style.blur} fit={imageCss ? undefined : fit}>
				{#if isVideoFile(dataItem?.data.image.name)}
					<!-- Videos loop silently, like an animated image (OBS browser sources can't take audio from here anyway). -->
					<video
						class="w-full h-full"
						style={`object-fit: ${fit}; ${imageCss};`}
						src={`${url}/public/custom/${overlayId}/image/${encodeURI(dataItem.data.image.name)}`}
						autoplay
						muted
						loop
						playsinline
						disablepictureinpicture
					></video>
				{:else}
					<img
						use:colorOverlay={dataItem?.data.colorOverlay}
						class="w-full h-full"
						style={`object-fit: ${fit}; ${imageCss};`}
						style:visibility={broken && !defaultPreview ? 'hidden' : undefined}
						src={`${url}/public/custom/${overlayId}/image/${encodeURI(dataItem.data.image.name)}`}
						alt="custom"
						onload={() => (broken = false)}
						onerror={() => (broken = true)}
					/>
				{/if}
			</Blurred>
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
		sound={dataItem.data.sound}
		blur={style.blur}
	/>
{/if}
