<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Page from '$lib/components/Page.svelte';
	import PhoneChat from '$lib/components/chat/PhoneChat.svelte';
	import { chatPhone, electronEmitter, isAuthorized } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// The chat on a phone. Somebody at the computer allows this one phone first (electron/services/chat/phoneChats.ts).
	let name = $state(''), named = false;
	let access = $derived($chatPhone?.access);
	const ask = () => name.trim() && $electronEmitter.emit('ChatAccessAsk', name.trim());

	// What it was called when it asked, also after a reload.
	watch(() => $chatPhone?.name, (given) => {
		if (named || !given) return;
		named = true;
		name ||= given;
	});
</script>

{#if $isAuthorized && access === 'yes'}
	<PhoneChat />
{:else}
	<Page>
		{#if access}
			<form class="frame" onsubmit={prevent(ask)}>
				<div class="row">
					{#if access === 'asked'}
						<span class="grow"><b>Waiting for the computer</b><span class="note">Somebody there has to allow {$chatPhone?.name}.</span></span>
					{:else if access === 'no'}
						<span class="grow"><b>The computer said no</b><span class="note">You can ask again.</span></span>
					{:else}
						<span class="grow"><b>Ask your AI from this phone</b><span class="note">Somebody at the computer has to allow it.</span></span>
					{/if}
				</div>
				<div class="row">
					<input class="field grow" type="text" maxlength="40" autocomplete="off" aria-label="Name of this phone" placeholder="Nova's phone" bind:value={name} />
					<button class="btn" class:btn-main={access !== 'asked'} disabled={!name.trim()}>{access === 'asked' ? 'Ask again' : 'Ask'}</button>
				</div>
			</form>
		{/if}
	</Page>
{/if}

<style>
	/* A phone zooms in on a field with smaller text. */
	.field { height: 2.5rem; font-size: 1rem; }
	.row .btn { height: 2.5rem; }
</style>
