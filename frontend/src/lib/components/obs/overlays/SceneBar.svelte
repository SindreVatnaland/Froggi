<script lang="ts">
	import { isElectron } from '$lib/utils/store.svelte';
	import SceneSelect from './selector/SceneSelect.svelte';

	// Sticky scene picker for the overlay lists (Overlays, Deleted overlays). The bar spans the whole
	// window; in the app its content stays clear of the side navbars.
</script>

<div class="room" />
<div class="scene-bar border-t border-secondary-color background-primary-color" class:scene-bar--app={$isElectron}>
	<p class="bar-label">Scene</p>
	<SceneSelect />
</div>

<style>
	.room { height: 3.5rem; } /* the bar covers nothing of the page's end */
	.scene-bar {
		position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
		display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap;
		padding: 0.6rem 1rem calc(0.75rem + env(safe-area-inset-bottom));
	}
	@media (orientation: landscape) { .scene-bar--app { padding-left: 6rem; padding-right: 6rem; } }
	/* A phone: one line to swipe through, beside the Home button. */
	@media (orientation: portrait) {
		.scene-bar { flex-wrap: nowrap; padding-right: 5rem; }
		.scene-bar :global(.choices) { flex-wrap: nowrap; overflow-x: auto; }
		.scene-bar :global(.choice) { flex: none; }
	}
	.bar-label {
		font-size: 0.75rem; font-weight: 600;
		color: var(--muted-color); white-space: nowrap; flex-shrink: 0;
	}
</style>
