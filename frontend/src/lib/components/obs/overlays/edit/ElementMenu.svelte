<script lang="ts">
	import { COL } from '$lib/models/const';
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { touch } from '$lib/utils/grid';
	import { inside } from '$lib/utils/inside';
	import { overlayClips } from '$lib/utils/store.svelte';
	import ClipPicture from './ClipPicture.svelte';

	/** Right click on an element, in the list or on the canvas, or beside them all: opens where you clicked. */
	interface Props {
		x: number;
		y: number;
		layers: Layer[];
		layerIndex: number;
		item: GridContentItem | undefined;
		/** How many are selected. */
		count: number;
		/** An example from Froggi: its elements can only be copied. */
		fixed?: boolean;
		onmove: (to: number | 'new') => void;
		oncopy: (cut: boolean) => void;
		onpaste: (clipId?: string) => void;
		onduplicate: () => void;
		onremove: () => void;
		onclose: () => void;
	}

	let { x, y, layers, layerIndex, item, count, fixed = false, onmove, oncopy, onpaste, onduplicate, onremove, onclose }: Props = $props();

	const full = (layer: Layer) => !!item && layer.items.some((i) => touch(i[COL], item[COL]));
	let earlier = $state(false);
</script>

<svelte:window onclick={onclose} oncontextmenucapture={onclose} onkeydown={(e) => e.key === 'Escape' && onclose()} />

{#key earlier}
	<div class="menu" role="menu" style="left:{x}px;top:{y}px" use:inside>
		{#if earlier}
			<span class="note">Paste earlier</span>
			<div class="clips">
				{#each $overlayClips as clip (clip.id)}
					<button role="menuitem" onclick={() => onpaste(clip.id)}><ClipPicture {clip} /><span>{clip.name}</span></button>
				{/each}
			</div>
		{:else}
			{#if item && count === 1 && !fixed}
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
			{/if}
			{#if count > 1}<span class="note">{count} elements</span>{/if}
			{#if item && !fixed}<button role="menuitem" onclick={() => oncopy(true)}>Cut</button>{/if}
			{#if item}<button role="menuitem" onclick={() => oncopy(false)}>Copy</button>{/if}
			{#if !fixed}
				<button role="menuitem" disabled={!$overlayClips.length} onclick={() => onpaste()}>Paste</button>
				<button role="menuitem" disabled={!$overlayClips.length} onclick={(e) => { e.stopPropagation(); earlier = true; }}>Paste earlier…</button>
			{/if}
			{#if item && !fixed}
				<button role="menuitem" class="line" onclick={onduplicate}>Duplicate</button>
				<button role="menuitem" onclick={onremove}>Delete</button>
			{/if}
		{/if}
	</div>
{/key}

<style>
	.menu { position: fixed; z-index: 60; display: flex; flex-direction: column; width: 14rem; border: 1px solid var(--secondary-color); border-radius: 0.25rem; background-color: var(--primary-color); font-size: 0.8125rem; }
	.menu > button, .note { padding: 0.375rem 0.75rem; text-align: left; }
	.layers { display: flex; flex-wrap: wrap; gap: 0.25rem; padding: 0 0.75rem 0.5rem; border-bottom: 1px solid var(--line-color); }
	.layers button { min-width: 1.75rem; padding: 0.125rem 0.375rem; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.menu > .line { border-top: 1px solid var(--line-color); }
	.clips { max-height: min(22rem, 60vh); overflow-y: auto; border-top: 1px solid var(--line-color); }
	.clips button { display: flex; align-items: center; gap: 0.625rem; width: 100%; padding: 0.375rem 0.75rem; text-align: left; }
	.clips button > span:last-child { min-width: 0; overflow-wrap: anywhere; }
	button:hover:not(:disabled) { background-color: var(--tint-color); }
	button:disabled { opacity: 0.45; }
	button[aria-current='true'] { border-color: var(--secondary-color); opacity: 1; font-weight: 700; }
</style>
