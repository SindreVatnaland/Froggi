<script lang="ts">
	/** What goes along (attachments() in chatFiles.ts): photos as they are sent, other files by their name. */
	import { tick } from 'svelte';
	import { FileText, LoaderCircle, X } from 'lucide-svelte';
	import type { Attached, attachments } from '$lib/utils/chatFiles';

	interface Props {
		attached: ReturnType<typeof attachments>;
		/** What to know about them. */
		note?: string;
		locked?: boolean;
		/** Where the focus goes when one is taken away: the button that had it is gone. */
		adder: HTMLElement;
	}

	let {
		attached,
		note = '',
		locked = false,
		adder
	}: Props = $props();

	const takeAway = async (file: Attached) => {
		attached.takeAway(file);
		await tick();
		adder.focus();
	};
</script>

{#if $attached.files.length || $attached.reading || $attached.problem}
	<div class="files">
		{#each $attached.files as file (file)}
			<span class="file" class:photo={file.picture}>
				{#if file.picture}<img src={file.picture} alt={file.name} />{:else}<FileText size={18} strokeWidth={1.75} /><span class="name">{file.name}</span>{/if}
				<button class="btn btn-icon" type="button" title="Take away" aria-label="Take {file.name} away" disabled={locked} onclick={() => takeAway(file)}><X size={14} /></button>
			</span>
		{/each}
		{#if $attached.reading}<LoaderCircle size={18} class="running" aria-label="Reading the file" />{/if}
		{#if $attached.problem}<p class="note" role="status">{$attached.problem}</p>{/if}
		{#if note && $attached.files.length}<p class="note">{note}</p>{/if}
	</div>
{/if}

<style>
	.files { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; min-width: 0; max-width: 100%; }
	.note { flex-basis: 100%; }
	.file { display: flex; align-items: center; gap: 0.5rem; min-width: 2.5rem; max-width: 100%; padding: 0.25rem 0.25rem 0.25rem 0.5rem; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.file > :global(svg) { flex: none; }
	.name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.photo { position: relative; padding: 0; }
	.photo img { display: block; height: var(--photo, 6rem); max-width: 14rem; object-fit: contain; border-radius: 0.1875rem; }
	.photo .btn { position: absolute; top: 0.25rem; right: 0.25rem; background: var(--primary-color); }
</style>
