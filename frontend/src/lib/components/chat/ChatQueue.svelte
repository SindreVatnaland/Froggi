<script lang="ts">
	import { tick } from 'svelte';
	import type { ChatWaiting } from '$lib/models/types/chat';
	import { electronEmitter } from '$lib/utils/store.svelte';

	// Written while the AI works: they go one after the other when it is done (conversation.ts). In the window's chat and on a phone.
	let { waiting, busy }: { waiting: ChatWaiting[]; busy: boolean } = $props();
	const tell = (id: string, does: 'edit' | 'keep' | 'send' | 'away', text?: string) => $electronEmitter.emit('ChatWaiting', id, does, text);

	/** The field of the one that is being changed. Froggi holds that message until then, and another page can be next: what is typed is never lost. */
	function field(input: HTMLTextAreaElement, { id, text }: ChatWaiting) {
		let kept = false;
		input.value = text;
		const grow = () => {
			input.style.height = 'auto'; // phones don't know `field-sizing` yet
			input.style.height = `${input.scrollHeight}px`;
		};
		const keep = (words: string) => {
			kept = true;
			tell(id, 'keep', words);
		};
		const onKey = (e: KeyboardEvent) => {
			if (e.isComposing || (e.key !== 'Escape' && (e.key !== 'Enter' || e.shiftKey))) return;
			e.preventDefault();
			e.stopPropagation();
			keep(e.key === 'Escape' ? text : input.value);
		};
		const onSubmit = (e: Event) => {
			e.preventDefault();
			keep(input.value);
		};
		input.addEventListener('input', grow);
		input.addEventListener('keydown', onKey);
		input.form?.addEventListener('submit', onSubmit);
		void tick().then(() => {
			grow();
			input.focus();
		});
		return { destroy: () => void (kept || tell(id, 'keep', input.value)) };
	}
</script>

{#each waiting as message (message.id)}
	<div class="waiting" class:wide={message.editing}>
		{#each message.files as name}<p class="note">{name}</p>{/each}
		{#if message.editing}
			<form>
				<textarea rows="1" maxlength="20000" aria-label="Waiting message" use:field={message}></textarea>
				<div><button class="btn">Save</button></div>
			</form>
		{:else}
			{#if message.text}<p>{message.text}</p>{/if}
			<div>
				<span class="note">Waiting</span>
				{#if !busy}<button class="btn-quiet" onclick={() => tell(message.id, 'send')}>Send now</button>{/if}
				<button class="btn-quiet" onclick={() => tell(message.id, 'edit')}>Edit</button>
				<button class="btn-quiet" onclick={() => tell(message.id, 'away')}>Take back</button>
			</div>
		{/if}
	</div>
{/each}

<style>
	.waiting { width: fit-content; max-width: 88%; margin: 0.6rem 0 0 auto; padding: 0.5rem 0.8rem; border: 1px solid var(--line-color); border-radius: 0.375rem; overflow-wrap: anywhere; }
	.wide { width: 88%; }
	p { white-space: pre-wrap; }
	div > div, form > div { display: flex; align-items: center; justify-content: flex-end; gap: 0.9rem; margin-top: 0.25rem; }
	.note { margin-right: auto; }
	textarea { display: block; width: 100%; max-height: 11rem; resize: none; background: transparent; font: inherit; outline: none; }
	@media (pointer: coarse) {
		div > button { min-height: 2.75rem; }
		div > div { margin: -0.25rem 0 -0.5rem; } /* the buttons are taller than their words */
		textarea { font-size: 1rem; } /* a phone zooms in on a field with smaller text */
	}
</style>
