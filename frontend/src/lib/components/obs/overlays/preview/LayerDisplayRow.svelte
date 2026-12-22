<script lang="ts">
	import type { Layer, Overlay } from '$lib/models/types/overlay';
	import { fly } from 'svelte/transition';
	import { currentOverlayEditor, electronEmitter, statsScene } from '$lib/utils/store.svelte';
	import {
		deleteLayer,
		duplicateLayer,
		moveLayer,
		newLayer,
		updateScene,
	} from '$lib/components/obs/overlays/edit/OverlayHandler.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import RightClick from '$lib/components/context/RightClick.svelte';
	import LayerPreview from './LayerPreview.svelte';
	import WarningList from '../WarningList.svelte';
	import type { OverlayWarning } from '$lib/utils/overlayWarnings';

	export let curOverlay: Overlay;
	export let layerIndex: number;
	export let selectedLayerIndex: number = 0;
	export let scrollToBottom: Function;
	export let layer: Layer;
	/** Warnings per item id in this scene (utils/overlayWarnings.ts). */
	export let warnings: Record<string, OverlayWarning[]> = {};
	$: layerWarnings = (layer.items ?? []).flatMap((i) => warnings[i.id] ?? []);

	$: isSelected = selectedLayerIndex === layerIndex;
	let isLastRow = curOverlay[$statsScene]?.layers.length === layerIndex + 1;

	$: scene = curOverlay[$statsScene];

	let deleteLayerModalOpen = false;

	const changeEditLayer = (layerIndex: number) => {
		$electronEmitter.emit('CurrentOverlayEditor', {
			...$currentOverlayEditor,
			layerIndex: layerIndex,
		});
		selectedLayerIndex = layerIndex;
	};

	const handleChecked = () => {
		if (!curOverlay) return;
		curOverlay[$statsScene].layers[layerIndex].preview =
			!curOverlay[$statsScene].layers[layerIndex].preview;
		updateScene(curOverlay, $statsScene);
	};

	const renameLayer = (title: string) => {
		if (!curOverlay) return;
		curOverlay[$statsScene].layers[layerIndex].title = title.trim() || undefined;
		updateScene(curOverlay, $statsScene);
	};
</script>

{#if layer}
	<RightClick
		menuItems={[
			{
				onClick: async () => {
					moveLayer(curOverlay.id, $statsScene, scene.id, layerIndex, -1);
				},
				displayText: 'Move Up',
			},
			{
				onClick: async () => {
					moveLayer(curOverlay.id, $statsScene, scene.id, layerIndex, 1);
				},
				displayText: 'Move Down',
			},
			{
				onClick: async () => {
					duplicateLayer(curOverlay.id, $statsScene, layerIndex);
				},
				displayText: 'Duplicate',
			},
			{
				onClick: () => {
					deleteLayerModalOpen = true;
				},
				displayText: 'Delete',
			},
		]}
	>
		<div
			class={`w-full border-b-1 border-t-1 border-secondary-color gap-1 p-1 grid grid-flow-col grid-cols-6 justify-between items-center background-primary-color bg-opacity-30 hover:bg-opacity-60`}
			style={`${isSelected && 'background-color: rgba(255, 255, 255, 0.50);'}`}
		>
			<div class="col-span-1 grid justify-center">
				{#key layer}
					<input
						type="checkbox"
						class="w-4 h-4"
						checked={layer.preview}
						on:change={handleChecked}
					/>
				{/key}
			</div>

			<div class="col-span-2 grid justify-center">
				<button
					class="w-full h-full transition"
					on:click={() => changeEditLayer(layerIndex)}
				>
					<div class="h-10 aspect-video rounded-sm border-secondary">
						<LayerPreview bind:layerId={layer.id} bind:overlayId={curOverlay.id} />
					</div>
				</button>
			</div>
			<button
				class="w-full h-full col-span-1 grid justify-center text-sm font-bold text-secondary-color transition"
				on:click={() => changeEditLayer(layer.index)}
			>
				<div class="w-full h-full grid justify-center items-center">
					{layer.index + 1}
				</div>
			</button>
			<div class="w-full h-full col-span-1 grid justify-center items-center gap-0.5">
				<button
					class="w-6 h-5 grid justify-center items-center hover:scale-[1.05]"
					on:click={() => moveLayer(curOverlay.id, $statsScene, scene.id, layerIndex, -1)}
				>
					<img src="/image/button-icons/up.png" alt="up" class="dark:invert w-3 h-3" />
				</button>
				<button
					class="w-6 h-5 grid justify-center items-center hover:scale-[1.05]"
					on:click={async () => moveLayer(curOverlay.id, $statsScene, scene.id, layerIndex, 1)}
				>
					<img src="/image/button-icons/down.png" alt="down" class="dark:invert w-3 h-3" />
				</button>
			</div>
			<div class="w-full h-full col-span-1 grid justify-center items-center">
				<button
					class="w-5 h-6 grid justify-center items-center hover:scale-[1.05]"
					on:click={async () => (deleteLayerModalOpen = true)}
				>
					<img src="/image/button-icons/remove.png" alt="remove" style="filter: invert(0.5)" />
				</button>
			</div>
		</div>
		{#if layerWarnings.length}
			<div class="layer-warning"><WarningList warnings={layerWarnings} /></div>
		{/if}
		<input
			class="layer-title background-primary-color bg-opacity-30 text-secondary-color"
			placeholder={`Layer ${layer.index + 1}`}
			value={layer.title ?? ''}
			on:change={(e) => renameLayer(e.currentTarget.value)}
			on:keydown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
		/>
		<div class="w-full items-center overflow-hidden">
			<button
				class="w-full h-full justify-center background-primary-color bg-opacity-40 hover:bg-opacity-60"
				on:click={async () => {
					if (isLastRow) setTimeout(() => scrollToBottom(), 50);
					await newLayer(curOverlay.id, $statsScene, scene.id, layerIndex + 1);
				}}
			>
				<h1 class="text-secondary-color">+</h1>
			</button>
		</div>
		<ConfirmModal
			bind:open={deleteLayerModalOpen}
			on:confirm={() => deleteLayer(curOverlay.id, $statsScene, scene.id, layer.id)}
		>
			Delete layer?
		</ConfirmModal>
	</RightClick>
{/if}

<style>
	.layer-warning {
		font-size: 0.68rem;
		padding: 0.1rem 0.5rem;
		color: #ef4444;
	}
	.layer-title {
		width: 100%;
		height: 1.25rem;
		padding: 0 0.5rem;
		font-size: 0.7rem;
		border: none;
		outline: none;
	}
	.layer-title::placeholder {
		color: var(--secondary-color);
		opacity: 0.35;
	}
</style>
