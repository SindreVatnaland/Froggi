<script lang="ts">
	import { urls } from '$lib/utils/store.svelte';
	import { pageScale } from '$lib/utils/pageZoom';
	import Blurred from '$lib/components/Blurred.svelte';

	interface Props {
		class?: string;
		style?: string;
		src: string;
		title: string;
		isElement?: boolean;
		/** Web page element: its place on the grid and its zoom in percent. */
		box?: any;
		zoom?: number | undefined;
		blur?: number | undefined;
	}

	let {
		class: _class = '',
		style: _style = '',
		src,
		title,
		isElement = false,
		box = { w: 1, h: 1 },
		zoom = undefined,
		blur = undefined
	}: Props = $props();

	let isSameOrigin = $derived(!!$urls && (
		src.includes($urls.local.split('://')[1]) ||
		src.includes($urls.external.split('://')[1])
	) && isElement);

	let itemWidth = $state(0);
	let itemHeight = $state(0);

	let scale = $derived(pageScale(itemWidth, itemHeight, box, zoom));
</script>

{#if isSameOrigin}
	<div>Cannot embed this url</div>
{:else}
	<div
		class={`relative ${_class} w-full h-full m-0`}
		style={_style}
		bind:clientWidth={itemWidth}
		bind:clientHeight={itemHeight}
	>
		{#if scale && src && !src.startsWith('undefined')}
			<Blurred {blur} stay>
				<!-- color-scheme: on a dark page (SecondaryOverlay) a see-through web page would get a white ground. -->
				<iframe
					class="absolute m-0"
					style={`color-scheme: normal; transform: scale(${scale}) ;transform-origin: top left; width: ${
						itemWidth / scale
					}px; height: ${itemHeight / scale}px;`}
					{src}
					{title}
					allowtransparency={true}
					allow="autoplay; encrypted-media"
					sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-modals"
				></iframe>
			</Blurred>
		{/if}
		<div class="absolute inset-0 z-2"></div>
	</div>
{/if}
