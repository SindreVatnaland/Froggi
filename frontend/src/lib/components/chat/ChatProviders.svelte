<script lang="ts">
	/** /connect with OpenCode: a key for one of its providers, pasted right here. That provider's models show up by themselves. */
	import { CHAT_PROVIDERS, type ChatProvider, type ChatStatus } from '$lib/models/types/chat';
	import { prevent } from '$lib/utils/prevent';
	import { electronEmitter } from '$lib/utils/store.svelte';

	let { status, openPage }: { status: ChatStatus; openPage: (page?: string) => void } = $props();
	const IDS = Object.keys(CHAT_PROVIDERS) as ChatProvider[];
	let picked: ChatProvider = $state('openrouter');
	let key = $state('');
	let provider = $derived(CHAT_PROVIDERS[picked]);

	const save = (id: ChatProvider, value: string) => {
		$electronEmitter.emit('ChatKey', value, id);
		key = '';
	};
</script>

{#each IDS.filter((id) => status.providers?.includes(id)) as id (id)}
	<div class="flex w-full items-center gap-2"><span class="flex-1">{CHAT_PROVIDERS[id].name} is connected</span><button class="btn" onclick={() => save(id, '')}>Remove key</button></div>
{/each}
<select class="field w-full" aria-label="Provider" bind:value={picked}>
	{#each IDS as id (id)}<option value={id}>{CHAT_PROVIDERS[id].name}</option>{/each}
</select>
<form class="flex w-full gap-2" onsubmit={prevent(() => save(picked, key))}>
	<input class="field flex-1" type="password" autocomplete="off" placeholder="API key" aria-label="API key" bind:value={key} />
	<button class="btn" disabled={!key.trim()}>Save</button>
</form>
<p class="note">{provider.about}</p>
<button class="btn-quiet" onclick={() => openPage(provider.keyPage)}>Get a key</button>
