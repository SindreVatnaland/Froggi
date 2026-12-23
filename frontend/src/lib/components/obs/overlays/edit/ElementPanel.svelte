<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { COL, ROW } from '$lib/models/const';
	import type { ElementPayload, GridContentItem } from '$lib/models/types/overlay';
	import { electronEmitter, overlays, statsScene } from '$lib/utils/store.svelte';
	import { elementName } from '$lib/utils/elementKind';
	import { cloneDeep } from 'lodash';
	import { onDestroy } from 'svelte';
	import ElementSelectModal from '../selector/ElementSelectModal.svelte';
	import StylingSelect from '../selector/StylingSelect.svelte';
	import { fixTransition } from './fixTransition';
	import { getNewElementPayload } from './OverlayHandler.svelte';
	import { panelDraft, saveNow } from './panelDraft';

	/** The selected element's settings. Made anew for every element ({#key} in Edit.svelte). */
	export let overlayId: string;
	export let item: GridContentItem;
	export let place: (box: { x?: number; y?: number; w?: number; h?: number }) => void;
	export let duplicate: () => void;
	export let remove: () => void;

	const scene = $statsScene;
	const id = item.id;
	let elementId: CustomElement;
	let payload: ElementPayload;
	let choosing = false;

	const load = () => {
		elementId = item.elementId;
		payload = { ...getNewElementPayload(), ...cloneDeep(item.data) };
	};
	load();

	const put = () => {
		const layer = $overlays[overlayId]?.[scene]?.layers.find((l) => l.items.some((i) => i.id === id));
		if (!layer) return;
		const at = layer.items.findIndex((i) => i.id === id);
		const next = fixTransition({ ...layer.items[at], elementId, data: cloneDeep(payload) });
		layer.items[at] = next;
		$overlays = $overlays;
		return [next.elementId, next.data];
	};
	const send = () => $electronEmitter.emit('SceneUpdate', overlayId, scene, $overlays[overlayId][scene]);
	const draft = panelDraft(put, send, load);
	$: if (elementId === CustomElement.CustomBoxIframe && item.elementId !== elementId) payload.zoom ??= 100;
	$: draft.incoming([item.elementId, item.data]);
	$: draft.changed([elementId, payload]);
	onDestroy(saveNow);

	const BOX: { key: 'x' | 'y' | 'w' | 'h'; label: string; title: string; max: number }[] = [
		{ key: 'x', label: 'X', title: 'From the left', max: COL },
		{ key: 'y', label: 'Y', title: 'From the top', max: ROW },
		{ key: 'w', label: 'W', title: 'Width', max: COL },
		{ key: 'h', label: 'H', title: 'Height', max: ROW },
	];
	const typed = (key: string, value: number) => {
		if (!Number.isNaN(value)) place({ [key]: value }); // an empty field waits for the next digit
	};
</script>

<!-- svelte-ignore a11y-click-events-have-key-events a11y-no-static-element-interactions -->
<div class="panel" on:input|capture={draft.touch} on:change|capture={draft.touch} on:click|capture={draft.touch}>
<div class="settings">
	<header><span title={elementName(item)}>{elementName(item)}</span><button class="btn" on:click={() => (choosing = true)}>Change</button></header>
	<div class="box">
		{#each BOX as { key, label, title, max } (key)}
			<label class="inset" {title}><span>{label}</span><input type="number" min={0} {max} value={item[COL][key]} on:input={(e) => typed(key, e.currentTarget.valueAsNumber)} /></label>
		{/each}
	</div>
	<StylingSelect bind:selectedElementId={elementId} bind:payload selectedItemId={id} />
</div>
<footer>
	<button class="btn" on:click={duplicate}>Duplicate</button>
	<button class="btn" on:click={remove}>Delete</button>
</footer>
<ElementSelectModal title="Change element" bind:selectedElementId={elementId} bind:open={choosing} />
</div>

<style>
	.panel { display: flex; flex: 1; flex-direction: column; min-height: 0; }
	.settings { flex: 1; min-height: 0; overflow-y: auto; }
	header { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.625rem 0.75rem; font-weight: 700; }
	header span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	header .btn { height: 1.75rem; }
	.box { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.25rem; padding: 0 0.75rem 0.75rem; }
	footer { display: flex; gap: 0.5rem; padding: 0.625rem 0.75rem; border-top: 1px solid var(--line-color); }
	footer .btn { flex: 1; }
</style>
