<script lang="ts">
	import type { Layer } from '$lib/models/types/overlay';
	import { align, collide, equalGaps, type Boxes, type Side } from '$lib/utils/arrange';
	import { isEqual } from 'lodash';
	import { AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalSpaceAround, AlignStartHorizontal, AlignStartVertical, AlignVerticalSpaceAround } from 'lucide-svelte';
	import LayerChoice from './LayerChoice.svelte';

	/** Several elements are selected: what works on all of them. */
	interface Props {
		layers: Layer[];
		chosen: string[];
		/** Where they stand. */
		boxes: Boxes;
		onplace: (boxes: Boxes) => void;
		onmove: (to: number | 'new') => void;
		oncopy: (cut: boolean) => void;
		onduplicate: () => void;
		onremove: () => void;
	}

	let { layers, chosen, boxes, onplace, onmove, oncopy, onduplicate, onremove }: Props = $props();

	const SIDES: [Side, string, typeof AlignStartVertical][] = [
		['left', 'Align left', AlignStartVertical],
		['center', 'Align center', AlignCenterVertical],
		['right', 'Align right', AlignEndVertical],
		['top', 'Align top', AlignStartHorizontal],
		['middle', 'Align middle', AlignCenterHorizontal],
		['bottom', 'Align bottom', AlignEndHorizontal],
	];
</script>

{#snippet step(name: string, next: Boxes, Icon: typeof AlignStartVertical)}
	{@const piled = collide(layers, next)}
	<button class="btn btn-icon" aria-label={name} title={piled ? `${name}: they would lie on top of each other` : name} disabled={piled || isEqual(next, boxes)} onclick={() => onplace(next)}><Icon size={16} /></button>
{/snippet}

<div class="settings">
	<header>{chosen.length} elements</header>
	<span class="note">Align</span>
	<div class="steps">
		{#each SIDES as [side, name, Icon] (side)}{@render step(name, align(boxes, side), Icon)}{/each}
	</div>
	{#if chosen.length > 2}
		<span class="note">Equal gaps</span>
		<div class="steps">
			{@render step('Equal gaps from left to right', equalGaps(boxes, 'x'), AlignHorizontalSpaceAround)}
			{@render step('Equal gaps from top to bottom', equalGaps(boxes, 'y'), AlignVerticalSpaceAround)}
		</div>
	{/if}
	<span class="note">Move to layer</span>
	<LayerChoice {layers} {chosen} {onmove} />
</div>
<footer>
	<button class="btn" onclick={() => oncopy(true)}>Cut</button>
	<button class="btn" onclick={() => oncopy(false)}>Copy</button>
	<button class="btn" onclick={onduplicate}>Duplicate</button>
	<button class="btn" onclick={onremove}>Delete</button>
</footer>

<style>
	.settings { flex: 1; min-height: 0; overflow-y: auto; padding: 0 0.75rem 0.75rem; }
	header { padding: 0.625rem 0; font-weight: 700; }
	.note { display: block; margin: 0.5rem 0 0.375rem; }
	header + .note { margin-top: 0; }
	.steps { display: flex; gap: 0.25rem; }
	footer { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; padding: 0.625rem 0.75rem; border-top: 1px solid var(--line-color); }
</style>
