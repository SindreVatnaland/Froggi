<script lang="ts">
	import { canDrawInGame } from '$lib/utils/inGame';
	import { prevent } from '$lib/utils/prevent';
	import Modal from '$lib/components/modal/Modal.svelte';
	import OverlayPreviewScaled from './preview/OverlayPreviewScaled.svelte';
	import {
		isAuthorized,
		isElectron,
		isMobile,
		statsScene,
		electronEmitter,
		injectedOverlays,
		autoInjectOverlays,
		froggiSettings,
		overlays,
	} from '$lib/utils/store.svelte';
	import SceneSelect from './selector/SceneSelect.svelte';
	import SampleMoments from './sample/SampleMoments.svelte';
	import type { SampleRun } from '$lib/utils/sampleGame';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { deleteOverlay, duplicateOverlay } from './edit/OverlayHandler.svelte';
	import { offText } from '$lib/utils/overlayAssets';
	import { editorPath } from '$lib/utils/overlayPath';
	import { goto } from '$app/navigation';
	import type { Overlay } from '$lib/models/types/overlay';
	import EmbedModal from './edit/EmbedModal.svelte';
	import { tick } from 'svelte';
	import { MODAL_CLOSE_MS } from '$lib/models/const';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open?: boolean;
		overlay: Overlay | undefined;
		/** The sample game is played in it. */
		run?: SampleRun;
	}

	let { open = $bindable(false), overlay, run = $bindable() }: Props = $props();

	/** Froggi's own window, and a browser on another computer with the host password. A phone only shows them. */
	let canEdit = $derived($isElectron || ($isAuthorized && !$isMobile));
	let deleteOverlayModalOpen = $state(false);
	let isEmbedModalOpen = $state(false);
	let editingName = $state(false);
	let draftName = $state('');
	let nameInput: HTMLInputElement = $state()!;

	let isInjected = $derived($injectedOverlays.includes(overlay?.id ?? ''));
	// "Toggled to inject" = in the persisted auto-inject set (survives Dolphin disconnect).
	let isInjectToggled = $derived($autoInjectOverlays.includes(overlay?.id ?? ''));
	let autoInjectPromptOpen = $state(false);
	let isVertical = $derived((overlay?.aspectRatio?.height ?? 0) > (overlay?.aspectRatio?.width ?? 1));
	let arW = $derived(overlay?.aspectRatio?.width ?? 16);
	let arH = $derived(overlay?.aspectRatio?.height ?? 9);

	let off = $derived(offText($overlays[overlay?.id ?? ''], $statsScene)); // the live one: the AI may change it meanwhile

	function downloadOverlay() {
		if (!overlay) return;
		$electronEmitter.emit('OverlayDownload', overlay.id);
	}

	// Same as delete: close first, add the copy after the close animation (see handleDelete).
	const createDuplicateOverlay = () => {
		if (!overlay) return;
		const source = overlay;
		open = false;
		setTimeout(() => duplicateOverlay(source), MODAL_CLOSE_MS);
	};

	const injectOverlay = (overlayId: string | undefined) => {
		if (!overlayId) return;
		// First time the user toggles an overlay ON, ask whether to auto-inject going forward.
		const turningOn = !$autoInjectOverlays.includes(overlayId);
		const neverAsked = $froggiSettings?.autoInjectEnabled === undefined;
		if (turningOn && neverAsked) {
			autoInjectPromptOpen = true;
			return;
		}
		$electronEmitter.emit('InjectOverlay', overlayId);
	};

	const resolveAutoInjectPrompt = (enable: boolean) => {
		$electronEmitter.emit('SetAutoInjectEnabled', enable);
		autoInjectPromptOpen = false;
		if (overlay?.id) $electronEmitter.emit('InjectOverlay', overlay.id);
	};

	// Close the modals first and send the delete once their close animation (200ms) is done: if the
	// overlay data changes while the modal is closing, Svelte 3 never finishes the outro and the
	// invisible full-screen modal layer keeps blocking every click (app looked frozen).
	const handleDelete = () => {
		const id = overlay?.id;
		open = false;
		setTimeout(() => deleteOverlay(id), MODAL_CLOSE_MS);
	};

	const startEditName = async () => {
		if (!canEdit || overlay?.isDemo) return;
		editingName = true;
		await tick();
		nameInput?.focus();
		nameInput?.select();
	};

	const commitName = () => {
		if (!overlay) { editingName = false; return; }
		const trimmed = draftName.trim();
		if (trimmed && trimmed !== overlay.title) {
			$electronEmitter.emit('OverlayUpdate', { ...overlay, title: trimmed });
		}
		editingName = false;
	};

	const onNameKeydown = (e: KeyboardEvent) => {
		if (e.key === 'Enter') commitName();
		if (e.key === 'Escape') { e.preventDefault(); draftName = overlay?.title ?? ''; editingName = false; } // the window stays
	};

	let inGame = $derived(canDrawInGame($froggiSettings?.platform));

	watch(() => [overlay, editingName], () => { if (overlay && !editingName) draftName = overlay.title ?? ''; });
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 46rem); overflow-y: auto;">
		<!-- A click on the name renames it. -->
		{#if editingName}
			<input bind:this={nameInput} class="field title" aria-label="Name" bind:value={draftName} onblur={commitName} onkeydown={onNameKeydown} />
		{:else}
			<button
				class="dialog-title title"
				class:editable={canEdit && !overlay?.isDemo}
				onclick={startEditName}
				title={canEdit && !overlay?.isDemo ? 'Click to rename' : undefined}
			>
				{overlay?.title}
			</button>
		{/if}

		<div class="preview" style="aspect-ratio: {arW}/{arH}; {isVertical ? 'height: 50vh' : 'width: 100%'};">
			{#if overlay?.id}
				<OverlayPreviewScaled overlayId={overlay.id} run={open ? run : undefined} drawn />
			{/if}
		</div>
		<div class="self-center">{#if run}<SampleMoments bind:run />{:else}<SceneSelect />{/if}</div>
		{#if off && !run}<p class="note self-center">{off}</p>{/if}

		{#if $isElectron}
			<div class="frame">
				<div class="row">
					<b class="grow">Show in OBS or on another device</b>
					<button class="btn" onclick={() => (isEmbedModalOpen = true)}>Get link</button>
				</div>
				<label class="row">
					<span class="grow">
						<b>Show inside the game</b>
						{#if inGame && isInjectToggled && !isInjected}<span class="note">Waiting for the game</span>{/if}
					</span>
					{#if inGame}
						<!-- The switch follows what Froggi says: the first time a question comes before it. -->
						<input type="checkbox" class="switch" checked={isInjectToggled} onclick={prevent(() => injectOverlay(overlay?.id))} />
					{:else}
						<span class="tag">Windows and Linux</span>
					{/if}
				</label>
			</div>
		{/if}
		{#if overlay?.isDemo}<p class="note">An example from Froggi. Duplicate it to change it.</p>{/if}

		<div class="dialog-actions flex-wrap">
			{#if canEdit}
				<button class="btn mr-auto" disabled={overlay?.isDemo} onclick={() => (deleteOverlayModalOpen = true)}>Delete</button>
				{#if $isElectron}
					<button class="btn" disabled={overlay?.isDemo} title="Save it as a .froggi file" onclick={downloadOverlay}>Export</button>
				{:else}
					<button class="btn" onclick={() => goto(`/obs/overlay/${overlay?.id}/view`)}>View</button>
				{/if}
				<button class="btn" onclick={createDuplicateOverlay}>Duplicate</button>
				<button class="btn btn-main" disabled={overlay?.isDemo} onclick={() => goto(editorPath(overlay?.id ?? '', !!$isElectron))}>Edit</button>
			{:else}
				<button class="btn" disabled={overlay?.isDemo} onclick={() => goto(`/obs/overlay/${overlay?.id}/layers/external`)}>Edit preview</button>
				<button class="btn btn-main" onclick={() => goto(`/obs/overlay/${overlay?.id}/view`)}>View</button>
			{/if}
		</div>
	</div>
	<Modal open={autoInjectPromptOpen} onclose={() => (autoInjectPromptOpen = false)}>
		<div class="dialog">
			<p class="dialog-title">Show it every time the game starts?</p>
			<div class="dialog-actions">
				<button class="btn" onclick={() => resolveAutoInjectPrompt(false)}>
					Just this time
				</button>
				<button class="btn btn-main" onclick={() => resolveAutoInjectPrompt(true)}>
					Every time
				</button>
			</div>
		</div>
	</Modal>

	<ConfirmModal bind:open={deleteOverlayModalOpen} onconfirm={handleDelete}>
		Delete this overlay? You can bring it back under Deleted overlays.
	</ConfirmModal>
	<EmbedModal title="Show in OBS or on another device" overlayId={overlay?.id} bind:open={isEmbedModalOpen} />
</Modal>

<style>
	.title { align-self: flex-start; max-width: calc(100% - 1.5rem); text-align: left; overflow-wrap: anywhere; }
	input.title { width: 24rem; font-weight: 700; }
	button.title { cursor: default; }
	.editable.title { cursor: pointer; }
	.editable:hover { text-decoration: underline; }
	.preview { flex: none; align-self: center; max-width: 100%; max-height: 50vh; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.375rem; }
</style>
