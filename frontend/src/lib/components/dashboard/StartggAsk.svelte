<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, startgg } from '$lib/utils/store.svelte';

	// An AI wants to change something on start.gg: only a click here sends it. Closing it = no.
	let ask = $derived($startgg?.ask ?? null);
	const answer = (yes: boolean) => ask && $electronEmitter.emit('StartggAnswer', ask.id, yes);
</script>

<!-- Above everything else, like the dialog for secrets. -->
<div class="top">
	<Modal open={!!ask} onclose={() => answer(false)}>
		{#if ask}
			<div class="dialog">
				<p class="dialog-title">{ask.by} wants to send to start.gg</p>
				<div>
					<p class="words">{ask.words}</p>
					<p class="note">{ask.about}</p>
				</div>
				<div class="dialog-actions">
					<button class="btn" onclick={() => answer(false)}>Don't send</button>
					<button class="btn btn-main" onclick={() => answer(true)}>Send to start.gg</button>
				</div>
			</div>
		{/if}
	</Modal>
</div>

<style>
	.top { position: relative; z-index: 200; }
	p { overflow-wrap: anywhere; }
	.dialog-title { padding-right: 1rem; }
</style>
