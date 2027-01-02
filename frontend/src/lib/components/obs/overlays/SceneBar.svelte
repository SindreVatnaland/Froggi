<script lang="ts">
	import { isElectron } from '$lib/utils/store.svelte';
	import SceneSelect from './selector/SceneSelect.svelte';
	import SampleMoments from './sample/SampleMoments.svelte';
	import type { SampleRun } from '$lib/utils/sampleGame';

	/** With the sample game it is the way to its moments: the scene that is live stays alone. */
	let { run = $bindable() }: { run?: SampleRun } = $props();

	// Sticky scene picker for the overlay lists (Overlays, Deleted overlays). The bar spans the whole
	// window; in the app its content stays clear of the side navbars.
</script>

<div class="room"></div>
<div class="scene-bar border-t border-secondary-color background-primary-color" class:scene-bar--app={$isElectron}>
	{#if run}
		<p class="bar-label">Sample game</p>
		<SampleMoments bind:run />
	{:else}
		<p class="bar-label">Scene</p>
		<SceneSelect />
	{/if}
</div>

<style>
	.room { height: 3.5rem; } /* the bar covers nothing of the page's end */
	.scene-bar {
		position: fixed; left: 0; right: 0; bottom: var(--bar, 0rem); z-index: 20;
		display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;
		padding: 0.6rem 1rem calc(0.75rem + var(--home-line, env(safe-area-inset-bottom)));
	}
	.scene-bar--app { padding-left: 6rem; padding-right: 6rem; } /* between the app's side bars */
	/* A phone: one line to swipe through. Beside the floating Home button, where there is one. */
	@media (orientation: portrait) {
		.scene-bar:not(.scene-bar--app) { flex-wrap: nowrap; padding-right: calc(1rem + var(--home-button, 4rem)); }
		.scene-bar:not(.scene-bar--app) :global(.choices) { flex-wrap: nowrap; overflow-x: auto; }
		.scene-bar:not(.scene-bar--app) :global(.choice) { flex: none; }
	}
	.bar-label {
		font-size: 0.75rem; font-weight: 600;
		color: var(--muted-color); white-space: nowrap; flex-shrink: 0;
	}
</style>
