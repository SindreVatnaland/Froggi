<script lang="ts">
	import { urls } from '$lib/utils/store.svelte';
	import { pageScale } from '$lib/utils/pageZoom';

	let _class: string = '';
	let _style: string = '';
	export { _class as class };
	export { _style as style };
	export let src: string;
	export let title: string;
	export let isElement: boolean = false;
	/** Web page element: its place on the grid and its zoom in percent. */
	export let box = { w: 1, h: 1 };
	export let zoom: number | undefined = undefined;

	$: isSameOrigin = !!$urls && (
		src.includes($urls.local.split('://')[1]) ||
		src.includes($urls.external.split('://')[1])
	) && isElement;

	let itemWidth = 0;
	let itemHeight = 0;

	$: scale = pageScale(itemWidth, itemHeight, box, zoom);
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
			<iframe
				class="absolute m-0"
				style={`transform: scale(${scale}) ;transform-origin: top left; width: ${
					itemWidth / scale
				}px; height: ${itemHeight / scale}px;`}
				{src}
				{title}
				allowtransparency={true}
				allow="autoplay; encrypted-media"
				sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-modals"
			/>
		{/if}
		<div class="w-full h-full absolute z-2" />
	</div>
{/if}
