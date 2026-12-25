<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import { electronEmitter, localEmitter } from '$lib/utils/store.svelte';
	import { kebabCase } from 'lodash';
	import { onMount } from 'svelte';

	interface Props {
		acceptedExtensions?: string[];
		label?: string | undefined;
		directory: string;
		fileName: string;
		onchange: (name: string) => void;
	}

	let {
		acceptedExtensions = [],
		label = undefined,
		directory,
		fileName,
		onchange
	}: Props = $props();

	let button: HTMLElement = $state()!;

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
		onchange(reportedFileName);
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
	<button class="btn w-full" bind:this={button} onclick={uploadFile}>Choose file</button>
</div>
