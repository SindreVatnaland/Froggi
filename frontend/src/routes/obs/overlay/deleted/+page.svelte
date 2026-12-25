<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import OverlayCard from '$lib/components/obs/overlays/OverlayCard.svelte';
	import OverlayPreviewScaled from '$lib/components/obs/overlays/preview/OverlayPreviewScaled.svelte';
	import { electronEmitter, isElectron, overlays } from '$lib/utils/store.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import type { Overlay } from '$lib/models/types/overlay';
	import { MODAL_CLOSE_MS } from '$lib/models/const';
	import SceneBar from '$lib/components/obs/overlays/SceneBar.svelte';

	// Restored overlays stay mounted but hidden — see the overlays list page for why.
	let all = $derived(Object.values($overlays ?? {}).sort((a, b) => (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')));
	let deletedCount = $derived(all.filter((o) => o.deletedAt).length);

	let selected: Overlay | undefined = $state(undefined);
	let confirmPermanentOpen = $state(false);

	const formatDate = (iso: string | null | undefined) => (iso ? new Date(iso).toLocaleString() : '');

	// Close the modal first, change the data after its close animation — see OverlayPreviewModal.
	const restore = () => {
		if (!selected) return;
		const id = selected.id;
		selected = undefined;
		setTimeout(() => $electronEmitter.emit('OverlayRestore', id), MODAL_CLOSE_MS);
	};

	// The id is taken when the confirm opens: clicking Confirm also counts as a click outside the preview
	// modal, which clears `selected` before onconfirm runs.
	let pendingDeleteId: string | undefined = undefined;
	const askDeletePermanently = () => {
		pendingDeleteId = selected?.id;
		confirmPermanentOpen = true;
	};
	const deletePermanently = () => {
		const id = pendingDeleteId;
		pendingDeleteId = undefined;
		selected = undefined;
		if (id) setTimeout(() => $electronEmitter.emit('OverlayDeletePermanent', id), MODAL_CLOSE_MS);
	};
</script>

<Page wide lead={deletedCount ? '' : 'Nothing here'}>
	<div class="gallery">
		{#each all as overlay (overlay.id)}
			<div style:display={overlay.deletedAt ? null : 'none'}>
				<OverlayCard {overlay} note="Deleted {formatDate(overlay.deletedAt)}" onclick={() => (selected = overlay)} />
			</div>
		{/each}
	</div>
</Page>

<Modal open={!!selected} onclose={() => (selected = undefined)}>
	{#if selected}
		<div class="dialog" style="overflow-y: auto;">
			<p class="dialog-title">{selected.title}</p>
			<p class="note">Deleted {formatDate(selected.deletedAt)}</p>
			<div
				class="preview"
				style="aspect-ratio: {selected.aspectRatio?.width ?? 16} / {selected.aspectRatio?.height ?? 9};"
			>
				<OverlayPreviewScaled overlayId={selected.id} />
			</div>
			{#if $isElectron}
				<div class="dialog-actions">
					<button class="btn" onclick={askDeletePermanently}>
						Delete permanently
					</button>
					<button class="btn btn-main" onclick={restore}>
						Restore
					</button>
				</div>
			{/if}
		</div>
	{/if}
</Modal>

<!-- Same scene picker as the Overlays page, so a deleted overlay can be checked in every scene. -->
<SceneBar />

<ConfirmModal bind:open={confirmPermanentOpen} onconfirm={deletePermanently}>
	Permanently delete this overlay? This cannot be undone.
</ConfirmModal>

<style>
	.preview { flex: none; width: 100%; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.375rem; }
</style>
