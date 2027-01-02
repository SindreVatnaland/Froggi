<script lang="ts">
	import { onMount } from 'svelte';
	import { textfit } from 'svelte-textfit';

	interface Props {
		maxFont?: number;
		style?: string;
		class: string;
		children?: import('svelte').Snippet;
	}

	let {
		maxFont = 100,
		style = '',
		class: _class,
		children
	}: Props = $props();

	let parent: Node = $state()!;
	let innerWidth: number = $state()!;
	let innerHeight: number = $state()!;
	let outerWidth: number = $state()!;
	let outerHeight: number = $state()!;

	// Froggi's own fonts are loaded when the first text needs them: a text measured before that has the wrong size.
	let fits = $state(0);
	const again = () => fits++;
	onMount(() => {
		document.fonts?.addEventListener('loadingdone', again);
		return () => document.fonts?.removeEventListener('loadingdone', again);
	});

	// Its box got another size (somebody pulls its corner): it measures again, without being drawn anew. The first size is the one it was measured for.
	let box = $state('');
	const follow = (node: HTMLElement) => {
		let size = '';
		const watch = new ResizeObserver(() => {
			const now = `${node.clientWidth} ${node.clientHeight}`;
			if (size && now !== size) box = now;
			size = now;
		});
		watch.observe(node);
		return { destroy: () => watch.disconnect() };
	};

	/** In the middle of its box, unless its class says "items-start" (at the top) or "items-end" (at the bottom). */
	let upDown = $derived(/\bitems-/.test(_class) ? '' : 'items-center');
	/** Another box or another style (its letter spacing, its outline): a new object, so the fit runs again. */
	let fit = $derived.by(() => (void box, void style, { parent, mode: 'multi' as const, max: maxFont }));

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
					class={`w-full max-w-full whitespace-nowrap m-0 font-medium flex ${upDown} ${_class}`}
					style={`${style}`}
					bind:this={parent}
					use:follow
				>
					<h1
						use:textfit={fit}
						use:firstWords
						class="words"
					>
						{@render children?.()}
					</h1>
				</div>
			{/key}
		{/key}
	{/key}
{/key}

<style>
	/* In parts of the letters, so it is said here, where their size is. The last letter has no gap behind it. */
	.words { margin-right: calc(var(--letter-spacing, 0em) * -1); letter-spacing: var(--letter-spacing, normal); }
	*::-webkit-autobar {
		display: none;
	}
</style>
