<script lang="ts">
	/** An AI's text as elements (utils/chatText.ts), never as HTML. */
	import { goto } from '$app/navigation';
	import { parseChatText } from '$lib/utils/chatText';
	import { electronEmitter } from '$lib/utils/store.svelte';

	export let text: string;
	$: blocks = parseChatText(text);

	const open = (url: string) => (url.startsWith('/') ? goto(url) : $electronEmitter.emit('OpenUrl', url));
</script>

{#each blocks as block}
	{#if block.kind === 'code'}
		<pre>{block.text}</pre>
	{:else}
		<p class={block.kind} style={block.kind === 'item' ? `--depth: ${block.depth}` : ''}>
			{#if block.kind === 'item'}<span class="mark">{block.mark}</span>{/if}
			<!-- On one line: spaces between these would show up in the text. -->
			<span class="words">{#each block.content as piece}{#if piece.url}<button class="link" class:bold={piece.bold} title={piece.url} on:click={() => open(piece.url ?? '')}>{piece.text}</button>{:else if piece.code}<code>{piece.text}</code>{:else}<span class:bold={piece.bold} class:italic={piece.italic}>{piece.text}</span>{/if}{/each}</span>
		</p>
	{/if}
{/each}

<style>
	p { margin: 0.35rem 0; line-height: 1.5; }
	.words { white-space: pre-wrap; overflow-wrap: anywhere; }
	.heading { margin-top: 0.75rem; font-weight: 700; }
	.item { display: flex; gap: 0.4rem; margin: 0.15rem 0 0.15rem calc(var(--depth) * 0.9rem); }
	.mark { flex-shrink: 0; opacity: 0.6; }
	.bold { font-weight: 700; }
	.italic { font-style: italic; }
	.link { display: inline; text-align: left; text-decoration: underline; text-underline-offset: 2px; }
	code, pre {
		font-family: ui-monospace, Menlo, Consolas, monospace;
		background: color-mix(in srgb, var(--secondary-color) 10%, transparent);
		border-radius: 0.25rem;
	}
	.words code { padding: 0.05rem 0.25rem; font-size: 0.78rem; }
	pre { margin: 0.4rem 0; padding: 0.5rem; font-size: 0.75rem; white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
