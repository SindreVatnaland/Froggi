<script lang="ts">
	import { COL } from '$lib/models/const';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { touch } from '$lib/utils/grid';
	import { inside } from '$lib/utils/inside';

	/** Right click on an element, in the list or on the canvas: opens where you clicked. */
	interface Props {
		x: number;
		y: number;
		layers: Layer[];
		layerIndex: number;
		item: GridContentItem;
		onmove: (to: number | 'new') => void;
		onduplicate: () => void;
		onremove: () => void;
		onclose: () => void;
	}

	let { x, y, layers, layerIndex, item, onmove, onduplicate, onremove, onclose }: Props = $props();

	const full = (layer: Layer) => layer.items.some((i) => touch(i[COL], item[COL]));
</script>

<svelte:window onclick={onclose} oncontextmenucapture={onclose} onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div class="menu" role="menu" style="left:{x}px;top:{y}px" use:inside>
	<span class="note">Move to layer</span>
	<div class="layers">
		{#each layers as layer, i}
			<button
				role="menuitem"
				aria-current={i === layerIndex}
				disabled={i === layerIndex || full(layer)}
				title={i === layerIndex ? 'It is here' : full(layer) ? 'Another element is in this place' : layer.title || `Layer ${i + 1}`}
				onclick={() => onmove(i)}>{i + 1}</button
			>
		{/each}
		<button role="menuitem" onclick={() => onmove('new')}>New</button>
	</div>
	<button role="menuitem" onclick={onduplicate}>Duplicate</button>
	<button role="menuitem" onclick={onremove}>Delete</button>
</div>

<style>
	.menu { position: fixed; z-index: 60; display: flex; flex-direction: column; width: 12rem; border: 1px solid var(--secondary-color); border-radius: 0.25rem; background-color: var(--primary-color); font-size: 0.8125rem; }
	.menu > button, .note { padding: 0.375rem 0.75rem; text-align: left; }
	.layers { display: flex; flex-wrap: wrap; gap: 0.25rem; padding: 0 0.75rem 0.5rem; border-bottom: 1px solid var(--line-color); }
	.layers button { min-width: 1.75rem; padding: 0.125rem 0.375rem; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	button:hover:not(:disabled) { background-color: var(--tint-color); }
	button:disabled { opacity: 0.45; }
	button[aria-current='true'] { border-color: var(--secondary-color); opacity: 1; font-weight: 700; }
</style>
