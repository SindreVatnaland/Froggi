<script lang="ts">
	import { page } from '$app/stores';
	import { electronEmitter, localEmitter } from '$lib/utils/store.svelte';
	import { kebabCase } from 'lodash';
	import { createEventDispatcher, onMount } from 'svelte';

	export let acceptedExtensions: string[] = [];
	export let label: string | undefined = undefined;
	export let directory: string;
	export let fileName: string;

	const dispatch = createEventDispatcher();
	let button: HTMLElement;

	const overlayId = $page.params.overlay;

	const uploadFile = () => {
		$electronEmitter.emit(
			'ImportCustomFile',
			overlayId,
			directory,
			kebabCase(fileName),
			acceptedExtensions,
		);
	};

	const handleComplete = (reportedFileName: string) => {
		if (!acceptedExtensions.some((extension) => reportedFileName.includes(extension))) return;
		// Several uploaders can be on screen (e.g. one per RPS hand) — only take our own file.
		if (reportedFileName.replace(/\.[^.]+$/, '') !== kebabCase(fileName)) return;
		button.dispatchEvent(new Event('change', { bubbles: true })); // someone chose it: the editor's panels save it
		dispatch('change', reportedFileName);
	};

	onMount(() => {
		$localEmitter.on('ImportCustomFileComplete', handleComplete);
		return () => {
			$localEmitter.off('ImportCustomFileComplete', handleComplete);
		};
	});
</script>

<div class={label ? 'prop' : ''}>
	{#if label}<span>{label}</span>{/if}
	<button class="btn w-full" bind:this={button} on:click={uploadFile}>Choose file</button>
</div>
