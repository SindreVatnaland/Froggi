<script lang="ts">
	import type { TutorialBlock } from '$lib/content/tutorials/types';
	import { formatInline } from '$lib/content/tutorials/format';
	import CopyAssistantInstructions from '$lib/components/CopyAssistantInstructions.svelte';

	// One tutorial page from data (content/tutorials). The AI reads the same blocks as text.
	interface Props {
		title: string;
		blocks: TutorialBlock[];
	}

	let { title, blocks }: Props = $props();
</script>

<h2 class="t-title">{title}</h2>

{#each blocks as block}
	{#if block.type === 'heading'}
		<h3 class="t-heading">{@html formatInline(block.text)}</h3>
	{:else if block.type === 'text'}
		<p>{@html formatInline(block.text)}</p>
	{:else if block.type === 'list'}
		{#if block.ordered}
			<ol>{#each block.items as item}<li>{@html formatInline(item)}</li>{/each}</ol>
		{:else}
			<ul>{#each block.items as item}<li>{@html formatInline(item)}</li>{/each}</ul>
		{/if}
	{:else if block.type === 'image'}
		<figure>
			<img class="border-secondary" src={block.src} alt={block.caption} />
			<figcaption>{@html formatInline(block.caption)}</figcaption>
		</figure>
	{:else if block.type === 'video'}
		<figure>
			<!-- svelte-ignore a11y_media_has_caption -->
			<video class="border-secondary" src={block.src} autoplay loop muted playsinline></video>
			<figcaption>{@html formatInline(block.caption)}</figcaption>
		</figure>
	{:else if block.type === 'note'}
		<p class="t-note">{@html formatInline(block.text)}</p>
	{:else if block.type === 'copyInstructions'}
		<CopyAssistantInstructions cls="btn my-2" />
	{/if}
{/each}

<style>
	.t-title { font-size: 1.125rem; font-weight: 700; }
	.t-heading { font-size: 1rem; font-weight: 700; margin-top: 1.1rem; }
	figure { margin: 0.75rem 0; }
	/* Landscape shots fill the width; tall phone shots stay phone-sized. */
	figure img, figure video { display: block; margin: 0 auto; max-width: 100%; max-height: 30rem; width: auto; border-radius: 0.375rem; }
	figcaption { font-size: 0.8125rem; color: var(--muted-color); margin-top: 0.3rem; }
	.t-note { font-size: 0.875rem; padding: 0.625rem 0.75rem; border-radius: 0.375rem; background: var(--tint-color); }
</style>
