<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { COL, ROW } from '$lib/models/const';
	import type { ElementPayload, GridContentItem } from '$lib/models/types/overlay';
	import { statsScene } from '$lib/utils/store.svelte';
	import { elementName } from '$lib/utils/elementKind';
	import { STAGE_BEHIND, TRIGGER_CLICKS } from '$lib/utils/overlayElementDefaults';
	import { cloneDeep } from 'lodash';
	import { onDestroy } from 'svelte';
	import ElementSelectModal from '../selector/ElementSelectModal.svelte';
	import StylingSelect from '../selector/StylingSelect.svelte';
	import { fixTransition } from './fixTransition';
	import { changeItem, getNewElementPayload, sendScene } from './OverlayHandler.svelte';
	import { panelDraft, saveNow } from './panelDraft';
	import { watch } from '$lib/utils/watch.svelte';

	/** The selected element's settings. Made anew for every element ({#key} in Edit.svelte). */
	interface Props {
		overlayId: string;
		item: GridContentItem;
		place: (box: { x?: number; y?: number; w?: number; h?: number }) => void;
		duplicate: () => void;
		remove: () => void;
	}

	let {
		overlayId,
		item,
		place,
		duplicate,
		remove
	}: Props = $props();

	const scene = $statsScene;
	// svelte-ignore state_referenced_locally
	const id = item.id;
	let elementId: CustomElement = $state()!;
	let payload: ElementPayload = $state()!;
	let choosing = $state(false);

	const load = () => {
		elementId = item.elementId;
		payload = { ...getNewElementPayload(), ...cloneDeep(item.data) };
	};
	load();

	const put = () => {
		let next: GridContentItem | undefined;
		changeItem(overlayId, scene, id, (at) => (next = fixTransition({ ...at, elementId, data: $state.snapshot(payload) as ElementPayload })));
		return next && { elementId: next.elementId, data: next.data }; // named, so that an AI's change of another setting comes in beside this one
	};
	const send = () => sendScene(overlayId, scene);
	const draft = panelDraft(put, send, load, false, (both) => ({ elementId, data: payload } = cloneDeep(both) as Pick<GridContentItem, 'elementId' | 'data'>));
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

	// Changed into one of these: as a new one has it.
	watch(() => elementId, () => {
		if (item.elementId === elementId) return;
		if (elementId === CustomElement.CustomBoxIframe) payload.zoom ??= 100;
		if (TRIGGER_CLICKS.has(elementId) && !TRIGGER_CLICKS.has(item.elementId) && payload.controller) payload.controller.shape ??= 'circle';
		if (STAGE_BEHIND.has(elementId) && !STAGE_BEHIND.has(item.elementId)) payload.stageBehind ??= true;
	});
	watch(() => ({ elementId: item.elementId, data: item.data }), draft.incoming);
	watch(() => $state.snapshot({ elementId, data: payload }), draft.changed);
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="panel" oninputcapture={draft.touch} onchangecapture={draft.touch} onclickcapture={draft.touch}>
<div class="settings">
	<header><span title={elementName(item)}>{elementName(item)}</span><button class="btn" onclick={() => (choosing = true)}>Change</button></header>
	<div class="box">
		{#each BOX as { key, label, title, max } (key)}
			<label class="inset" {title}><span>{label}</span><input type="number" min={0} {max} value={item[COL][key]} oninput={(e) => typed(key, e.currentTarget.valueAsNumber)} /></label>
		{/each}
	</div>
	<StylingSelect bind:selectedElementId={elementId} bind:payload selectedItemId={id} />
</div>
<footer>
	<button class="btn" onclick={duplicate}>Duplicate</button>
	<button class="btn" onclick={remove}>Delete</button>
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
