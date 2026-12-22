<script lang="ts">
	import { page } from '$app/stores';
	import { COL, ROW, MIN } from '$lib/models/const';
	import {
		currentOverlayEditor,
		electronEmitter,
		overlays,
		statsScene,
	} from '$lib/utils/store.svelte';
	import { fade } from 'svelte/transition';
	import ElementModal from '$lib/components/obs/overlays/edit/ElementModal.svelte';
	import NumberInput from '$lib/components/input/NumberInput.svelte';
	import { updateScene } from '$lib/components/obs/overlays/edit/OverlayHandler.svelte';
	import { isNil, throttle } from 'lodash';
	import { LiveStatsScene } from '$lib/models/enum';
	import { GridContentItem, Overlay } from '$lib/models/types/overlay';

	const overlayId = $page.params.overlay;
	$: overlayEditor = $currentOverlayEditor;

	let selectedItem: GridContentItem | undefined;
	let selectedItemIndex: number;

	let isElementModalOpen = false;

	$: curOverlay = $overlays[overlayId];

	function getItemById(
		overlay: Overlay,
		statsScene: LiveStatsScene,
		selectedLayerIndex: number,
		selectedItemId: string | undefined,
	) {
		if (!overlay || selectedItemId === undefined) return;

		const items = overlay[statsScene]?.layers[selectedLayerIndex]?.items;

		if (!items) return;

		selectedItemIndex = items.map((i) => i.id).indexOf(selectedItemId);

		if (isNil(selectedItemIndex)) return;

		selectedItem = items[selectedItemIndex];
	}
	$: getItemById(curOverlay, $statsScene, overlayEditor.layerIndex ?? 0, overlayEditor.itemId);

	function clearItem() {
		selectedItem = undefined;
		selectedItemIndex = 0;
		$electronEmitter.emit('CurrentOverlayEditor', {
			...$currentOverlayEditor,
			itemId: undefined,
		});
	}
	$: $statsScene, clearItem();

	function handleOverflow() {
		if (!selectedItem) return;
		if (selectedItem[COL].x < 0) selectedItem[COL].x = 0;
		if (selectedItem[COL].y < 0) selectedItem[COL].y = 0;
		if (selectedItem[COL].w < MIN) selectedItem[COL].w = MIN;
		if (selectedItem[COL].h < MIN) selectedItem[COL].h = MIN;
		if (selectedItem[COL].x >= COL) selectedItem[COL].x = COL - MIN;
		if (selectedItem[COL].y >= ROW) selectedItem[COL].y = ROW - MIN;
		if (selectedItem[COL].x + selectedItem[COL].w > COL)
			selectedItem[COL].w = COL - selectedItem[COL].x;
		if (selectedItem[COL].y + selectedItem[COL].h > ROW)
			selectedItem[COL].h = ROW - selectedItem[COL].y;
	}

	function copyElement(itemId: string | undefined) {
		if (!curOverlay || isNil($currentOverlayEditor?.layerIndex) || isNil(itemId)) return;

		$electronEmitter.emit(
			'SceneItemDuplicate',
			overlayId,
			$statsScene,
			$currentOverlayEditor.layerIndex,
			itemId,
		);
	}

	function deleteElement(
		overlay: Overlay | undefined,
		statsScene: LiveStatsScene,
		layerIndex: number | undefined,
		itemId: string | undefined,
	) {
		if (!overlay || isNil(layerIndex) || isNil(itemId)) return;

		const items = overlay[statsScene]?.layers[layerIndex].items;

		overlay[statsScene].layers[layerIndex].items = items.filter((item) => item.id != itemId);

		clearItem();

		updateScene(curOverlay, statsScene);
	}

	function updateSelectItem(
		overlay: Overlay | undefined,
		statsScene: LiveStatsScene,
		layerIndex: number | undefined,
		selectedItem: GridContentItem | undefined,
	) {
		if (isNil(overlay) || isNil(layerIndex) || isNil(selectedItem)) return;

		handleOverflow();

		overlay[statsScene].layers[layerIndex].items[selectedItemIndex] = selectedItem;

		updateScene(overlay, statsScene);
	}

	/** A number typed in the row below the board. An empty field waits for the next digit. */
	function setBox(field: 'x' | 'y' | 'h' | 'w', value: number | null) {
		if (!selectedItem || isNil(value)) return;
		selectedItem[COL][field] = value;
		updateSelectItem(curOverlay, $statsScene, overlayEditor?.layerIndex, selectedItem);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!overlayEditor.itemId || !selectedItem) return;
		if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]')) return;
		const box = JSON.stringify(selectedItem[COL]);
		if (e.shiftKey) {
			if (e.key === 'ArrowDown') {
				selectedItem[COL].h += 1;
			}
			if (e.key === 'ArrowUp') {
				selectedItem[COL].h -= 1;
			}
			if (e.key === 'ArrowLeft') {
				selectedItem[COL].w -= 1;
			}
			if (e.key === 'ArrowRight') {
				selectedItem[COL].w += 1;
			}
		} else if (e.ctrlKey || e.cmdKey) {
			if (e.key === 'c') {
				copyElement(overlayEditor.itemId);
			}
			if (e.key === 'Backspace') {
				deleteElement(
					curOverlay,
					$statsScene,
					overlayEditor.layerIndex,
					overlayEditor.itemId,
				);
			}
		} else {
			if (e.key === 'ArrowDown') {
				selectedItem[COL].y += 1;
			}
			if (e.key === 'ArrowUp') {
				selectedItem[COL].y -= 1;
			}
			if (e.key === 'ArrowLeft') {
				selectedItem[COL].x -= 1;
			}
			if (e.key === 'ArrowRight') {
				selectedItem[COL].x += 1;
			}
			if (e.key === 'Del') {
				deleteElement(
					curOverlay,
					$statsScene,
					overlayEditor.layerIndex,
					overlayEditor.itemId,
				);
			}
			if (e.key === 'Esc') {
				clearItem();
			}
		}

		// Any other key (a screenshot shortcut too) changes nothing, so nothing is saved.
		if (selectedItem && JSON.stringify(selectedItem[COL]) !== box)
			updateSelectItem(curOverlay, $statsScene, overlayEditor?.layerIndex, selectedItem);
	}
</script>

<svelte:window on:keydown={throttle(handleKeydown, 50)} />

{#if !isNil(selectedItem)}
	<div class="w-full flex gap-1 items-end py-1" transition:fade={{ duration: 120 }}>
		<NumberInput
			compact
			value={selectedItem[COL].x}
			max={COL}
			label="X pos"
			on:change={(e) => setBox('x', e.detail)}
		/>
		<NumberInput
			compact
			value={selectedItem[COL].y}
			max={ROW}
			label="Y pos"
			on:change={(e) => setBox('y', e.detail)}
		/>
		<NumberInput
			compact
			value={selectedItem[COL].h}
			max={ROW}
			label="Height"
			on:change={(e) => setBox('h', e.detail)}
		/>
		<NumberInput
			compact
			value={selectedItem[COL].w}
			max={COL}
			label="Width"
			on:change={(e) => setBox('w', e.detail)}
		/>
		<div class="flex items-end gap-1 shrink-0">
			<button
				class="btn text-xs h-7 px-2 border-secondary rounded whitespace-nowrap"
				on:click={() => { isElementModalOpen = true; }}
			>Edit</button>
			<button
				class="btn text-xs h-7 px-2 border-secondary rounded whitespace-nowrap"
				on:click={() => copyElement(overlayEditor.itemId)}
			>Copy</button>
			<button
				class="btn text-xs h-7 px-2 border-secondary rounded whitespace-nowrap"
				on:click={() => deleteElement(curOverlay, $statsScene, overlayEditor.layerIndex, overlayEditor.itemId)}
			>Delete</button>
		</div>
	</div>
	{#key isElementModalOpen}
		<ElementModal bind:open={isElementModalOpen} isEdit={true} />
	{/key}
{/if}
