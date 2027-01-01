<script lang="ts">
	import type { Layer } from '$lib/models/types/overlay';
	import { fitsOn } from '$lib/utils/arrange';

	/** "Move to layer": one button per layer, for everything that is selected. They keep their places. */
	interface Props {
		layers: Layer[];
		chosen: string[];
		onmove: (to: number | 'new') => void;
		role?: 'menuitem';
	}

	let { layers, chosen, onmove, role }: Props = $props();

	let many = $derived(chosen.length > 1);
	const isHere = (layer: Layer) => chosen.every((id) => layer.items.some((item) => item.id === id));
	let apart = $derived(fitsOn(layers, chosen, 'new'));
	/** Also right after "New": pressed twice it would be two steps to undo. */
	let alone = $derived(layers.some((layer) => layer.items.length === chosen.length && isHere(layer)));
</script>

<div class="layers">
	{#each layers as layer, i}
		{@const here = isHere(layer)}
		{@const fits = fitsOn(layers, chosen, i)}
		<button
			{role}
			aria-current={here}
			disabled={here || !fits}
			title={here ? (many ? 'They are here' : 'It is here') : !apart ? 'They lie on top of each other' : !fits ? 'Another element is in this place' : layer.title || `Layer ${i + 1}`}
			onclick={() => onmove(i)}>{i + 1}</button
		>
	{/each}
	<button {role} disabled={!apart || alone} title={alone ? (many ? 'They have a layer of their own' : 'It has a layer of its own') : !apart ? 'They lie on top of each other' : many ? 'On a layer of their own' : 'On a layer of its own'} onclick={() => onmove('new')}>New</button>
</div>

<style>
	.layers { display: flex; flex-wrap: wrap; gap: 0.25rem; }
	button { min-width: 1.75rem; padding: 0.125rem 0.375rem; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; }
	button:hover:not(:disabled) { background-color: var(--tint-color); }
	button:disabled { opacity: 0.45; }
	button[aria-current='true'] { border-color: var(--secondary-color); opacity: 1; font-weight: 700; }
</style>
