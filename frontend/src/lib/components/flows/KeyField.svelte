<script context="module" lang="ts">
	import { writable } from 'svelte/store';
	/** The key field that had focus last: the key chips, the state picker and secrets insert into it. */
	export const activeKeyField = writable<{ insert: (key: string) => void; selected: () => string } | null>(null);
</script>

<script lang="ts">
	import { createEventDispatcher, onDestroy } from 'svelte';

	// Text field with {{key}} highlighting: known keys tinted, unknown keys underlined (+ listed under the field).
	// A textarea over a mirror div that shows the same text with the keys marked.
	export let value = '';
	/** Whether a {{key}} can be filled (trigger key or game-state path). */
	export let isKnown: (key: string) => boolean = () => true;
	export let multiline = false;
	export let rows = 6;
	export let placeholder = '';
	export let label = '';
	/** An address or a key: painted over in pictures an AI takes of Froggi's window (services/mcp/windowPicture.ts). */
	export let secret = false;

	const dispatch = createEventDispatcher<{ change: void }>();
	let area: HTMLTextAreaElement;
	let mirror: HTMLDivElement;

	$: parts = (value ?? '').split(/(\{\{\s*[\w.]+\s*\}\})/g).map((text) => {
		const key = text.match(/^\{\{\s*([\w.]+)\s*\}\}$/)?.[1];
		return { text, key, unknown: !!key && !isKnown(key) };
	});
	$: unknown = [...new Set(parts.filter((p) => p.unknown).map((p) => p.key))];

	const insert = (key: string) => {
		// A secret can be the whole address: it takes the place of a lone "https://".
		const isEmpty = key.startsWith('secret.') && /^https?:\/\/$/.test(value ?? '');
		const at = isEmpty ? 0 : area?.selectionStart ?? value.length;
		const end = isEmpty ? value.length : area?.selectionEnd ?? at;
		value = `${value.slice(0, at)}{{${key}}}${value.slice(end)}`;
		dispatch('change');
		requestAnimationFrame(() => {
			area?.focus();
			area?.setSelectionRange(at + key.length + 4, at + key.length + 4);
		});
	};
	const sync = () => {
		if (mirror && area) {
			mirror.scrollTop = area.scrollTop;
			mirror.scrollLeft = area.scrollLeft;
		}
	};
	export const field = { insert, selected: () => value.slice(area?.selectionStart, area?.selectionEnd) };
	onDestroy(() => activeKeyField.update((f) => (f === field ? null : f)));
</script>

<div class="named">
	{#if label}<span class="note" aria-hidden="true">{label}</span>{/if}
	<div class="key-field" class:multi={multiline} data-secret={secret || undefined}>
		<div class="mirror" bind:this={mirror} aria-hidden="true">
			{#each parts as p}{#if p.key}<mark class:bad={p.unknown}>{p.text}</mark>{:else}{p.text}{/if}{/each}{' '}
		</div>
		<textarea
			bind:this={area}
			bind:value
			rows={multiline ? rows : 1}
			{placeholder}
			aria-label={label || undefined}
			spellcheck="false"
			on:focus={() => activeKeyField.set(field)}
			on:scroll={sync}
			on:input={sync}
			on:change={() => dispatch('change')}
			on:keydown={(e) => !multiline && e.key === 'Enter' && e.preventDefault()}
		/>
	</div>
	{#if unknown.length}
		<p class="note unknown">Unknown key{unknown.length > 1 ? 's' : ''}, left empty: {unknown.map((k) => `{{${k}}}`).join(', ')}</p>
	{/if}
</div>

<style>
	.named { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
	.key-field {
		position: relative; border-radius: 0.25rem;
		border: 1px solid var(--line-color);
	}
	.key-field:focus-within { border-color: var(--secondary-color); }
	.mirror, textarea {
		margin: 0; padding: 0.45rem 0.5rem; font-family: monospace; font-size: 0.75rem; line-height: 1.35;
		white-space: pre; overflow: hidden; word-wrap: normal; box-sizing: border-box; width: 100%;
	}
	.multi .mirror, .multi textarea { white-space: pre-wrap; overflow-wrap: anywhere; }
	.mirror { position: absolute; inset: 0; color: transparent; pointer-events: none; }
	textarea {
		position: relative; display: block; background: transparent; color: var(--secondary-color);
		border: none; outline: none; resize: none; caret-color: var(--secondary-color);
	}
	textarea::placeholder { color: var(--muted-color); }
	.multi textarea { resize: vertical; overflow: auto; }
	mark { color: transparent; border-radius: 0.25rem; background: var(--line-color); }
	mark.bad { background: none; text-decoration: underline wavy var(--danger-color); }
	.unknown { overflow-wrap: anywhere; color: var(--danger-color); }
</style>
