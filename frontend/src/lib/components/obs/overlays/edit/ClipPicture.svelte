<script lang="ts">
	import GridContent from '$lib/components/obs/overlays/GridContent.svelte';
	import { COL, ROW } from '$lib/models/const';
	import { LiveStatsScene } from '$lib/models/enum';
	import type { Overlay, OverlayClip, Scene } from '$lib/models/types/overlay';
	import { placeOf } from '$lib/utils/grid';
	import { updateFont } from '../CustomFontHandler.svelte';
	import { onMount } from 'svelte';

	/** What was cut or copied, as the canvas draws it: only the piece of the canvas it takes. Its files are in its own folder. */
	let { clip }: { clip: OverlayClip } = $props();

	const WIDE = 64, HIGH = 36;
	let scene = $derived({ font: { family: clip.font }, layers: clip.layers.map((items, index) => ({ index, items })) } as unknown as Scene);
	let box = $derived.by(() => {
		const all = clip.layers.flat().map((item) => item[COL]);
		const x = Math.min(...all.map((b) => b.x)), y = Math.min(...all.map((b) => b.y));
		return { x, y, w: Math.max(...all.map((b) => b.x + b.w)) - x, h: Math.max(...all.map((b) => b.y + b.h)) - y };
	});
	/** The whole canvas, as large as it takes for the piece to fill the picture. */
	let width = $derived(Math.min((WIDE * COL) / box.w, ((HIGH * ROW) / box.h) * (clip.aspectRatio.width / clip.aspectRatio.height)));
	let height = $derived((width * clip.aspectRatio.height) / clip.aspectRatio.width);
	onMount(() => void updateFont({ id: `clip-${clip.id}`, [LiveStatsScene.Menu]: scene } as unknown as Overlay));
</script>

<span class="picture" style="width:{WIDE}px;height:{HIGH}px">
	<span class="piece" style="width:{(box.w / COL) * width}px;height:{(box.h / ROW) * height}px">
		<span class="whole" style="width:{width}px;height:{height}px;left:{(-box.x / COL) * width}px;top:{(-box.y / ROW) * height}px">
			{#each [...clip.layers].reverse() as items}
				{#each items as dataItem (dataItem.id)}
					<span class="item" style={placeOf(dataItem[COL])}><GridContent preview={true} {dataItem} curScene={scene} designWidth={width} designHeight={height} overlayId="clip-{clip.id}" /></span>
				{/each}
			{/each}
		</span>
	</span>
</span>

<style>
	/* Grey, so light and dark words both show. */
	.picture { display: grid; flex: none; place-items: center; overflow: hidden; border-radius: 0.1875rem; background-color: #808080; pointer-events: none; }
	.piece { position: relative; display: block; overflow: hidden; }
	.whole, .item { position: absolute; display: block; }
	.item { isolation: isolate; }
</style>
