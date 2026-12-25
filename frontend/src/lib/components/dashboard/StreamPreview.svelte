<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import { onMount } from 'svelte';
	import { streamEmbedUrl } from '$lib/utils/streamEmbed';

	// Watch your own stream from the dashboard. Saved per device (localStorage).
	const KEY = 'froggi.dashboard.streamPreview';
	const HIDDEN_KEY = 'froggi.dashboard.streamPreviewHidden';
	let hidden = $state(false);
	let input = $state('');
	let saved = $state('');
	let editing = $state(false);

	onMount(() => {
		saved = localStorage.getItem(KEY) ?? '';
		hidden = localStorage.getItem(HIDDEN_KEY) === '1';
		input = saved;
		editing = !saved;
	});

	const toggleHidden = () => {
		hidden = !hidden;
		localStorage.setItem(HIDDEN_KEY, hidden ? '1' : '0');
	};

	const save = () => {
		saved = input.trim();
		localStorage.setItem(KEY, saved);
		editing = !saved;
	};

	let embed = $derived(typeof location === 'undefined' ? undefined : streamEmbedUrl(saved, location.hostname));
	let draft = $derived(typeof location === 'undefined' ? undefined : streamEmbedUrl(input, location.hostname));
</script>

<div class="head">
	<h2 class="heading">Stream preview</h2>
	{#if saved && !editing && !hidden}<button class="btn-quiet" onclick={() => (editing = true)}>Change</button>{/if}
	<button class="btn-quiet" onclick={toggleHidden}>{hidden ? 'Show' : 'Hide'}</button>
</div>

<!-- hidden: nothing loads (the stream doesn't play in the background) -->
{#if !hidden}
	{#if editing}
		<form class="link" onsubmit={prevent(save)}>
			<input class="field" aria-label="Your stream" placeholder="twitch.tv/you or a YouTube link" bind:value={input} />
			<button class="btn">{input.trim() || !saved ? 'Show' : 'Clear'}</button>
		</form>
		{#if input.trim()}
			<p class="note mt-1">{draft ? `This is ${draft.platform === 'url' ? 'a web page' : draft.platform}` : 'This is not a link Froggi can show'}</p>
		{/if}
	{:else if embed}
		<iframe src={embed.url} title="Stream preview" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>
	{/if}
{/if}

<style>
	.head { display: flex; align-items: baseline; gap: 0.875rem; margin-top: 1.5rem; }
	.head .heading { margin: 0 auto 0.5rem 0; }
	.link { display: flex; gap: 0.5rem; }
	.link .field { flex: 1; }
	iframe { display: block; width: 100%; aspect-ratio: 16 / 9; border-radius: 0.375rem; background: #000; }
</style>
