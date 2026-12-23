<script lang="ts">
	import { page } from '$app/stores';
	import Page from '$lib/components/Page.svelte';

	export let heading = 'Tutorial';
	export let scenes: { title: string; component: any; props?: Record<string, unknown> }[] = [];

	let pageIndex = Number($page.url.searchParams.get('page') || 0);
	let top: HTMLElement;

	function show(index: number) {
		if (index < 0 || index >= scenes.length) return;
		pageIndex = index;
		top.scrollIntoView();
	}

	function handleKeyPress(e: KeyboardEvent) {
		if (e.key === 'ArrowLeft') show(pageIndex - 1);
		if (e.key === 'ArrowRight') show(pageIndex + 1);
	}
</script>

<svelte:window on:keydown={handleKeyPress} />

<div bind:this={top}>
	<Page title={heading}>
		<span slot="actions" class="note">{pageIndex + 1} of {scenes.length}</span>
		<div class="tutorial-content">
			{#key pageIndex}
				{#if scenes[pageIndex]}
					<svelte:component this={scenes[pageIndex].component} {...scenes[pageIndex].props ?? {}} />
				{/if}
			{/key}
		</div>
		<div class="steps">
			<button disabled={pageIndex === 0} class="btn" on:click={() => show(pageIndex - 1)}>Previous</button>
			{#each scenes as scene, i}
				<button class="step" class:step--done={i <= pageIndex} title="{i + 1}. {scene.title}" aria-label="Step {i + 1}: {scene.title}" on:click={() => show(i)} />
			{/each}
			<button disabled={pageIndex === scenes.length - 1} class="btn btn-main" on:click={() => show(pageIndex + 1)}>Next</button>
		</div>
	</Page>
</div>

<style>
	/* Always in the same place, also under a long step. */
	.steps { position: sticky; bottom: 0; display: flex; align-items: center; gap: 0.25rem; margin-top: 1.5rem; padding: 0.75rem 0; background: var(--primary-color); }
	.step { flex: 1; height: 1.5rem; border-block: 0.5625rem solid var(--primary-color); background: var(--line-color); }
	.step--done, .step:hover { background: var(--secondary-color); }
	.steps .btn:first-child { margin-right: 0.5rem; }
	.steps .btn:last-child { margin-left: 0.5rem; }
	@media (orientation: portrait) { .steps { padding-right: 4rem; } } /* beside the floating Home button */
</style>
