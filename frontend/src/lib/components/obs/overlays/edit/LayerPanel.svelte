<script lang="ts">
	import { inside } from '$lib/utils/inside';
	import type { Layer, Overlay } from '$lib/models/types/overlay';
	import type { OverlayWarning } from '$lib/utils/overlayWarnings';
	import { overlayClips, statsScene } from '$lib/utils/store.svelte';
	import { elementName } from '$lib/utils/elementKind';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import WarningList from '../WarningList.svelte';
	import { changeLayers, deleteLayer, duplicateLayer, moveLayer, newLayer, addsToSelection, select, selectToo, sendScene } from './OverlayHandler.svelte';
	import { Ellipsis, Eye, EyeOff } from 'lucide-svelte';
	import { flip } from 'svelte/animate';
	import { tick } from 'svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/** The scene's layers, the one on top first, each with its elements. */
	interface Props {
		overlay: Overlay;
		layerIndex: number;
		itemId: string | undefined;
		/** Everything that is selected, `itemId` too. */
		chosen?: string[];
		/** Only the selected layer is on the canvas. */
		only?: boolean;
		warnings?: Record<string, OverlayWarning[]>;
		/** An example from Froggi: only for looking. */
		fixed?: boolean;
		/** Right click on an element, which is selected then. */
		onmenu?: (at: MouseEvent) => void;
		onpaste?: (layerIndex: number) => void;
	}

	let {
		overlay,
		layerIndex,
		itemId,
		chosen = [],
		only = $bindable(false),
		warnings = {},
		fixed = false,
		onmenu,
		onpaste
	}: Props = $props();

	let scene = $derived(overlay[$statsScene]);
	let layers = $derived(scene?.layers ?? []);

	/** A layer's menu: at its button, or where somebody clicked right. `told`: it says what the layer is for. */
	let menu: { id: number | undefined; x: number; y: number; told?: boolean } | undefined = $state();
	let renaming: number | undefined = $state();
	let deleting: Layer | undefined = $state();
	let deleteOpen = $state(false);

	const save = (layer: Layer, change: Partial<Layer>) => {
		changeLayers(overlay.id, $statsScene, (at) => (at.id === layer.id ? { ...at, ...change } : at));
		sendScene(overlay.id, $statsScene);
	};
	const rename = async (layer: Layer) => {
		renaming = layer.id;
		await tick();
		document.getElementById(`layer-name-${layer.id}`)?.focus();
	};
	/** The layers there were when "New layer" or Duplicate was pressed: the new one, with so many elements, is picked as soon as it is there. */
	let before: { ids: (number | undefined)[]; holds: number } | undefined;
	const expect = (holds: number) => (before = { ids: layers.map(({ id }) => id), holds });
	const add = () => {
		expect(0);
		void newLayer(overlay.id, $statsScene, scene.id, layers.length ? layerIndex + 1 : 0);
	};
	watch(() => layers, () => {
		const at = before ? layers.findIndex(({ id, items }) => !before!.ids.includes(id) && items.length === before!.holds) : -1;
		if (at < 0) return;
		before = undefined;
		select(at);
	});
	const move = (index: number, by: number) => {
		void moveLayer(overlay.id, $statsScene, scene.id, index, by, layers[index].id);
		if (index !== layerIndex) select(index); // the picked one stays picked wherever it goes (Edit.svelte)
	};
	// The picked element stays in view when it was picked on the canvas.
	const reveal = (node: HTMLElement, on: boolean) => {
		const show = (now: boolean) => now && node.scrollIntoView({ block: 'nearest' });
		show(on);
		return { update: show };
	};
</script>

<svelte:window onclick={() => (menu = undefined)} onkeydown={(e) => e.key === 'Escape' && (menu = undefined)} />

<header><span>Layers</span><button class="btn" disabled={fixed} onclick={add}>New layer</button></header>
<label class="only"><span>Only this layer</span><input type="checkbox" class="switch" bind:checked={only} /></label>
<div class="list">
	{#each layers as layer, i (layer.id)}
		{@const name = layer.title || `Layer ${i + 1}`}
		{@const problems = (layer.items ?? []).flatMap((item) => warnings[item.id] ?? [])}
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<section class="layer" class:on={i === layerIndex} animate:flip={{ duration: 120 }} oncontextmenu={(e) => { e.preventDefault(); if (!fixed) menu = { id: layer.id, x: e.clientX, y: e.clientY }; }}>
			<div class="head">
				<button
					class="icon"
					disabled={fixed}
					class:off={layer.preview === false}
					title={layer.preview === false ? 'Hidden while you edit' : 'Hide while you edit'}
					aria-label="Show {name} while you edit"
					aria-pressed={layer.preview !== false}
					onclick={() => save(layer, { preview: layer.preview === false })}
				>
					{#if layer.preview === false}<EyeOff size={15} />{:else}<Eye size={15} />{/if}
				</button>
				{#if renaming === layer.id}
					<input
						id="layer-name-{layer.id}"
						class="field"
						value={layer.title ?? ''}
						placeholder="Layer {i + 1}"
						onkeydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
						onblur={(e) => {
							renaming = undefined;
							const title = e.currentTarget.value.trim() || undefined;
							if (title !== (layer.title || undefined)) save(layer, { title });
						}}
					/>
				{:else}
					<button class="name" onclick={() => select(i)} ondblclick={() => !fixed && rename(layer)}>{name}</button>
				{/if}
				<button class="icon" disabled={fixed} title="More" aria-label="More for {name}" aria-expanded={menu?.id === layer.id} onclick={(e) => { e.stopPropagation(); const { left, bottom } = e.currentTarget.getBoundingClientRect(); menu = menu?.id === layer.id ? undefined : { id: layer.id, x: left, y: bottom }; }}>
					<Ellipsis size={15} />
				</button>
			</div>
			{#if menu?.id === layer.id && menu}
				<div class="menu" style="left:{menu.x}px;top:{menu.y}px" use:inside={menu.told}>
					{#if layer.note}
						<button aria-expanded={!!menu.told} onclick={(e) => { e.stopPropagation(); if (menu) menu.told = !menu.told; }}>What is this layer for?</button>
						{#if menu.told}<p>{layer.note}</p>{/if}
					{/if}
					<button onclick={() => rename(layer)}>Rename</button>
					<button disabled={i === 0} onclick={() => move(i, -1)}>Move up</button>
					<button disabled={i === layers.length - 1} onclick={() => move(i, 1)}>Move down</button>
					<button disabled={!layer.items?.length} onclick={() => select(i, layer.items[0].id, layer.items.slice(1).map(({ id }) => id))}>Select all</button>
					<button disabled={!$overlayClips.length} onclick={() => onpaste?.(i)}>Paste</button>
					<button onclick={() => { expect(layer.items.length); void duplicateLayer(overlay.id, $statsScene, i, layer.id); }}>Duplicate</button>
					<button
						disabled={layers.length === 1}
						onclick={() => {
							deleting = layer;
							deleteOpen = true;
						}}>Delete</button
					>
				</div>
			{/if}
			{#if problems.length}<div class="problems"><WarningList warnings={problems} /></div>{/if}
			{#each layer.items ?? [] as item (item.id)}
				<button class="element" class:on={item.id === itemId || chosen.includes(item.id)} use:reveal={item.id === itemId} onclick={(e) => (addsToSelection(e) ? selectToo(i, item.id) : select(i, item.id))} oncontextmenu={(e) => { e.preventDefault(); e.stopPropagation(); menu = undefined; if (!chosen.includes(item.id)) select(i, item.id); onmenu?.(e); }}>{elementName(item)}</button>
			{/each}
		</section>
	{/each}
</div>

<ConfirmModal
	bind:open={deleteOpen}
	onconfirm={() => {
		if (!deleting) return;
		deleteLayer(overlay.id, $statsScene, scene.id, deleting.id);
		if (layers[layerIndex]?.id === deleting.id) select(Math.max(0, layerIndex - 1)); // another one: what is selected stays
	}}
>
	Delete {deleting?.title || 'this layer'} and the {deleting?.items?.length === 1 ? 'element' : 'elements'} on it?
</ConfirmModal>

<style>
	header { display: flex; align-items: center; justify-content: space-between; padding: 0.625rem 0.75rem; font-weight: 700; }
	header .btn { height: 1.75rem; }
	.only { display: flex; align-items: center; justify-content: space-between; padding: 0 0.75rem 0.625rem; font-size: 0.8125rem; cursor: pointer; }
	.list { flex: 1; min-height: 0; overflow-y: auto; padding: 0 0.75rem 0.75rem; }
	.layer { position: relative; margin-bottom: 0.5rem; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; }
	.layer.on { border-color: var(--secondary-color); }
	.head { display: flex; align-items: center; min-height: 2rem; }
	.icon { display: grid; flex: none; width: 1.875rem; height: 2rem; place-items: center; }
	.icon.off { color: var(--muted-color); }
	.icon:hover:not(:disabled) { background-color: var(--tint-color); }
	.icon:disabled { opacity: 0.45; }
	.name, .element { overflow: hidden; text-align: left; text-overflow: ellipsis; white-space: nowrap; }
	.name { flex: 1; min-width: 0; height: 2rem; font-weight: 600; }
	.head .field { flex: 1; height: 1.625rem; font-size: 0.8125rem; }
	.element { display: block; width: 100%; padding: 0.25rem 0.5rem 0.25rem 1.875rem; color: var(--muted-color); }
	.element:last-child { margin-bottom: 0.25rem; }
	.element:hover { background-color: var(--tint-color); }
	.element.on { background-color: var(--accent-color); color: var(--secondary-color); font-weight: 600; }
	.problems { padding: 0 0.5rem 0.375rem; color: var(--danger-color); }
	.menu { position: fixed; z-index: 60; display: flex; flex-direction: column; min-width: 8rem; border: 1px solid var(--secondary-color); border-radius: 0.25rem; background-color: var(--primary-color); }
	.menu button { padding: 0.375rem 0.75rem; text-align: left; }
	.menu button:hover:not(:disabled) { background-color: var(--tint-color); }
	.menu button:disabled { opacity: 0.45; }
	.menu p { max-width: 15rem; padding: 0 0.75rem 0.375rem; color: var(--muted-color); }
</style>
