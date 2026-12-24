<script lang="ts">
	import { onMount } from 'svelte';
	import { textfit } from 'svelte-textfit';

	export let maxFont = 100;
	export { _class as class };
	export let style = '';
	let _class: string;

	let parent: Node;
	let innerWidth: number;
	let innerHeight: number;
	let outerWidth: number;
	let outerHeight: number;

	// Froggi's own fonts are loaded when the first text needs them: a text measured before that has the wrong size.
	let fits = 0;
	const again = () => fits++;
	onMount(() => {
		document.fonts?.addEventListener('loadingdone', again);
		return () => document.fonts?.removeEventListener('loadingdone', again);
	});

	// An empty text fits at the largest size: words that come later (a name, once there is a game) would be huge.
	const firstWords = (node: HTMLElement) => {
		if (node.textContent?.trim()) return;
		const watch = new MutationObserver(() => {
			if (!node.textContent?.trim()) return;
			watch.disconnect();
			again();
		});
		watch.observe(node, { subtree: true, childList: true, characterData: true });
		return { destroy: () => watch.disconnect() };
	};
</script>

<svelte:window bind:innerWidth bind:innerHeight bind:outerWidth bind:outerHeight />

{#key `${innerWidth} ${fits}`}
	{#key innerHeight}
		{#key outerWidth}
			{#key outerHeight}
				<div
					class={`w-full max-w-full whitespace-nowrap m-0 font-medium flex items-center ${_class}`}
					style={`${style}`}
					bind:this={parent}
				>
					<h1
						use:textfit={{
							parent,
							mode: 'multi',
							max: maxFont,
						}}
						use:firstWords
					>
						<slot />
					</h1>
				</div>
			{/key}
		{/key}
	{/key}
{/key}

<style>
	*::-webkit-autobar {
		display: none;
	}
</style>
