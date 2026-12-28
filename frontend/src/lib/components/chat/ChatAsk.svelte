<script lang="ts">
	import type { ChatPart } from '$lib/models/types/chat';
	import { stepName } from '$lib/utils/chatText';
	import { electronEmitter, isElectron } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	// A step the person has to say yes to first: of a server they added, or a look at the web. In the window's chat and on a phone.
	let { part }: { part: Extract<ChatPart, { kind: 'ask' }> } = $props();
	const waits = waitingRow();
	watch(() => (part.state === 'open' ? 3 : 0), waits.set);
	let whose = $derived(part.web ? '' : `${part.server}: `);
	const answer = (...said: [yes: boolean, always?: boolean]) => $electronEmitter.emit('ChatAllow', part.id, ...said);
</script>

{#if part.state === 'open'}
	<div class="frame ask" class:row-waits={$waits} role="alert">
		<p>{whose}<b>{stepName({ name: part.step })}{part.web ? '?' : ''}</b></p>
		{#if part.input}<pre class:words={part.web}>{part.input}</pre>{/if}
		<div>
			<button class="btn btn-main" onclick={() => answer(true)}>{part.web ? 'Once' : 'Allow'}</button>
			{#if part.web}<button class="btn" title={$isElectron ? 'Never ask again. Settings, AI assistant takes it back.' : 'Until you start a new chat.'} onclick={() => answer(true, true)}>{$isElectron ? 'Always' : 'In this chat'}</button>{/if}
			<button class="btn-quiet" onclick={() => answer(false)}>{part.web ? 'No' : "Don't allow"}</button>
		</div>
	</div>
{:else}
	<p class="note">{whose}{stepName({ name: part.step })}, {part.state === 'yes' ? 'allowed' : 'not allowed'}</p>
{/if}

<style>
	.ask { display: flex; flex-direction: column; gap: 0.6rem; margin: 0.6rem 0; padding: 0.75rem 0.8rem; }
	.ask pre { max-height: 14rem; overflow-y: auto; font: 0.75rem/1.45 ui-monospace, Menlo, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
	.ask pre.words { font: inherit; }
	.ask div { display: flex; align-items: center; gap: 0.9rem; }
	b { font-weight: 600; }
	@media (pointer: coarse) { button { min-height: 2.75rem; padding-inline: 0.9rem; } }
</style>
