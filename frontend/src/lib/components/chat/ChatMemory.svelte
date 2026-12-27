<script lang="ts">
	/** What /memory shows: what the chat remembers about the person, for every AI the same (electron/services/chat/memory.ts). */
	import { onMount } from 'svelte';
	import { chatNotes, electronEmitter } from '$lib/utils/store.svelte';

	onMount(() => $electronEmitter.emit('ChatNotesRequest'));
</script>

{#if $chatNotes?.length}
	<ul class="frame w-full">
		{#each $chatNotes as { id, text } (id)}
			<li class="row"><span class="grow">{text}</span><button class="btn-quiet" aria-label="Forget: {text}" onclick={() => $electronEmitter.emit('ChatNoteForget', id)}>Forget</button></li>
		{/each}
	</ul>
{:else if $chatNotes}
	<p class="note">Nothing yet. Tell the chat what it should remember, like the colors you like.</p>
{/if}

<style>
	span { overflow-wrap: anywhere; }
</style>
