<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import OverlayCard from '$lib/components/obs/overlays/OverlayCard.svelte';
	import { isAuthorized, isElectron, isMobile, overlays } from '$lib/utils/store.svelte';
	import OverlayModal from '$lib/components/obs/overlays/OverlayModal.svelte';
	import OverlayPreviewModal from '$lib/components/obs/overlays/OverlayPreviewModal.svelte';
	import SceneBar from '$lib/components/obs/overlays/SceneBar.svelte';
	import type { Overlay } from '$lib/models/types/overlay';
	import { getOverlayById } from '$lib/components/obs/overlays/edit/OverlayHandler.svelte';

	let newOverlayModalOpen = $state(false);
	let overlayPreviewOpen = $state(false);
	let selectedOverlay: Overlay | undefined = $state(undefined);

	const openPreview = async (overlayId: string) => {
		selectedOverlay = await getOverlayById(overlayId);
		overlayPreviewOpen = true;
	};

	const handleError = (e: any) => {
		console.error(e);
		// @ts-ignore
		setTimeout(location.reload, 2000);
	};

	let search = $state('');

	// Deleted overlays stay mounted but hidden (style:display): removing a card in the same update that
	// changes its data (deletedAt) never completes in Svelte 3 — the card stayed on screen.
	let allOverlays = $derived(Object.values($overlays ?? {}).sort((a, b) => a.title.localeCompare(b.title)));
	const anyVisible = (items: Overlay[]) => items.some((o) => !o.deletedAt);
	let deletedCount = $derived(Object.values($overlays ?? {}).filter((o) => o.deletedAt).length);

	let customOverlays = $derived(allOverlays
		.filter((o) => !o.isDemo)
		.filter((o) => !search || o.title.toLowerCase().includes(search.toLowerCase())));

	let demoOverlays = $derived(allOverlays
		.filter((o) => o.isDemo)
		.filter((o) => !search || o.title.toLowerCase().includes(search.toLowerCase())));

	function groupByAspectRatio(items: Overlay[]): [string, Overlay[]][] {
		const map = new Map<string, Overlay[]>();
		for (const overlay of items) {
			const w = overlay.aspectRatio?.width ?? 16;
			const h = overlay.aspectRatio?.height ?? 9;
			const key = `${w}:${h}`;
			if (!map.has(key)) map.set(key, []);
			map.get(key)!.push(overlay);
		}
		return [...map.entries()].sort(([ak], [bk]) => {
			const [aw, ah] = ak.split(':').map(Number);
			const [bw, bh] = bk.split(':').map(Number);
			return bw / bh - aw / ah;
		});
	}

	let customGroups = $derived(groupByAspectRatio(customOverlays));
	let demoGroups = $derived(groupByAspectRatio(demoOverlays));
	let sections = $derived([
		{ name: 'Custom', overlays: customOverlays, groups: customGroups },
		{ name: 'Demo', overlays: demoOverlays, groups: demoGroups },
	].filter((section) => section.overlays.length));
</script>

<svelte:window onerror={handleError} />

<Page wide>
	{#snippet actions()}
	
			<input class="field" type="search" placeholder="Search" aria-label="Search" bind:value={search} />
			{#if !$isMobile}
				<a class="btn" class:locked={!$isAuthorized} href="/obs/overlay/assets">Asset packs</a>
				{#if deletedCount}<a class="btn" class:locked={!$isAuthorized} href="/obs/overlay/deleted">Deleted ({deletedCount})</a>{/if}
			{/if}
			{#if $isElectron || ($isAuthorized && !$isMobile)}<button class="btn btn-main" onclick={() => (newOverlayModalOpen = true)}>New overlay</button>{/if}
		
	{/snippet}

	{#each sections as section (section.name)}
		<section style:display={anyVisible(section.overlays) ? null : 'none'}>
			<h2 class="heading">{section.name}</h2>
			{#each section.groups as [ratio, overlays] (ratio)}
				<div style:display={anyVisible(overlays) ? null : 'none'}>
					{#if section.groups.length > 1}<p class="note ratio">{ratio}</p>{/if}
					<div class="gallery">
						{#each overlays as overlay (overlay.id)}
							<div style:display={overlay.deletedAt ? 'none' : null}>
								<OverlayCard {overlay} onclick={() => openPreview(overlay.id)} />
							</div>
						{/each}
					</div>
				</div>
			{/each}
		</section>
	{/each}
</Page>

<SceneBar />

{#if selectedOverlay}
	<OverlayPreviewModal bind:open={overlayPreviewOpen} overlay={selectedOverlay} />
{/if}

<OverlayModal bind:open={newOverlayModalOpen} />

<style>
	section + section { margin-top: 2rem; }
	.ratio { margin: 1rem 0 0.375rem; }
</style>
