<script lang="ts">
	import type { GridContentItem, Layer } from '$lib/models/types/overlay';
	import { inside } from '$lib/utils/inside';
	import { overlayClips } from '$lib/utils/store.svelte';
	import LayerChoice from './LayerChoice.svelte';
	import ClipPicture from './ClipPicture.svelte';

	/** Right click on an element, in the list or on the canvas, or beside them all: opens where you clicked. */
	interface Props {
		x: number;
		y: number;
		layers: Layer[];
		item: GridContentItem | undefined;
		/** Everything that is selected, `item` too. */
		chosen: string[];
		/** An example from Froggi: its elements can only be copied. */
		fixed?: boolean;
		onmove: (to: number | 'new') => void;
		oncopy: (cut: boolean) => void;
		onpaste: (clipId?: string) => void;
		onduplicate: () => void;
		onremove: () => void;
		onclose: () => void;
	}

	let { x, y, layers, item, chosen, fixed = false, onmove, oncopy, onpaste, onduplicate, onremove, onclose }: Props = $props();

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
			{#if chosen.length > 1}<b>{chosen.length} elements</b>{/if}
			{#if item && !fixed}
				<span class="note">Move to layer</span>
				<div class="layers"><LayerChoice {layers} {chosen} {onmove} role="menuitem" /></div>
			{/if}
			{#if item && !fixed}<button role="menuitem" onclick={() => oncopy(true)}>Cut</button>{/if}
			{#if item}<button role="menuitem" onclick={() => oncopy(false)}>Copy</button>{/if}
			{#if !fixed}
				<button role="menuitem" disabled={!$overlayClips.length} onclick={() => onpaste()}>Paste</button>
				<button role="menuitem" disabled={!$overlayClips.length} onclick={(e) => { e.stopPropagation(); earlier = true; }}>Paste earlier</button>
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
	.menu > button, .menu > b, .note { padding: 0.375rem 0.75rem; text-align: left; }
	.layers { padding: 0 0.75rem 0.5rem; border-bottom: 1px solid var(--line-color); }
	.menu > .line { border-top: 1px solid var(--line-color); }
	.clips { max-height: min(22rem, 60vh); overflow-y: auto; border-top: 1px solid var(--line-color); }
	.clips button { display: flex; align-items: center; gap: 0.625rem; width: 100%; padding: 0.375rem 0.75rem; text-align: left; }
	.clips button > span:last-child { min-width: 0; overflow-wrap: anywhere; }
	button:hover:not(:disabled) { background-color: var(--tint-color); }
	button:disabled { opacity: 0.45; }
</style>
