<script lang="ts">
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { chatDevices, electronEmitter } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	// A phone asks to use the chat, on Home and in Settings of Froggi's window. One at a time (electron/services/chat/phoneChats.ts).
	const waits = waitingRow();
	let asking = $derived($chatDevices.find((phone) => phone.since === null));
	let answered = $state(false); // just now: a double click must not answer the next phone too
	const answer = (yes: boolean) => {
		if (!asking) return;
		$electronEmitter.emit('ChatAccessAnswer', asking.id, yes);
		answered = true;
		setTimeout(() => (answered = false), 1000);
		notifications.update((toasts) => toasts.filter((t) => t.link !== '/')); // the one that led here
	};

	watch(() => (asking ? 3 : 0), waits.set);
</script>

{#if asking}
	<div class="frame asks">
		<div class="row wrap" class:row-waits={$waits} role="alert">
			<span class="grow"><b>{asking.name} wants to use the chat</b><span class="note">It can build overlays and flows, fix results and use OBS.</span></span>
			<span class="answers">
				<button class="btn" disabled={answered} onclick={() => answer(false)}>No</button>
				<button class="btn btn-main" disabled={answered} onclick={() => answer(true)}>Allow</button>
			</span>
		</div>
	</div>
{/if}

<style>
	.asks { margin-bottom: 0.75rem; }
	.answers { display: grid; flex: 1 0 12rem; grid-template-columns: 1fr 1fr; gap: 0.5rem; max-width: 18rem; }
</style>
