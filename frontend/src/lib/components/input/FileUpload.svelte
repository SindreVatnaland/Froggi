<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { contentOf } from '$lib/utils/chatFiles';
	import { fileProblem, isFileFor, newFileName } from '$lib/utils/overlayFiles';
	import { electronEmitter, isElectron, localEmitter } from '$lib/utils/store.svelte';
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

	let picker: HTMLInputElement = $state()!;

	/** Froggi's window: it asks which file. A browser on another computer sends one of its own. */
	const uploadFile = (file?: { name: string; data: string }) => {
		$electronEmitter.emit(
			'ImportCustomFile',
			overlayId,
			directory,
			newFileName(fileName),
			acceptedExtensions,
			...(file ? [file] : []),
		);
	};
	const MOST_MB = 11; // one message can be 16 MB (deviceAccess.ts), and a file grows by a third in it
	const sendFile = async () => {
		const file = picker.files?.[0];
		picker.value = ''; // the same one can be picked again
		if (!file) return;
		const problem = fileProblem(file.name, file.size) ?? (file.size > MOST_MB * 1024 * 1024 ? `"${file.name}" is too big: from here a file can be up to ${MOST_MB} MB.` : '');
		if (problem) return notifications.warning(problem, 8000);
		if (file.size > 1024 * 1024) notifications.info(`Sending ${file.name}. Keep this selected until it shows.`, 8000);
		uploadFile({ name: file.name, data: await contentOf(file) });
	};

	const handleComplete = (reportedFileName: string, forOverlay: string) => {
		if (forOverlay !== overlayId || !isFileFor(fileName, reportedFileName, acceptedExtensions)) return;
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
	<button class="btn w-full" bind:this={button} onclick={() => ($isElectron ? uploadFile() : picker.click())}>Choose file</button>
	{#if !$isElectron}<input type="file" hidden accept={acceptedExtensions.map((type) => `.${type.replace('.', '')}`).join()} bind:this={picker} onchange={sendFile} />{/if}
</div>
