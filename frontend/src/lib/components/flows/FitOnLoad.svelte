<script module lang="ts">
	/** Phones before iOS 17.4 don't have it, and the canvas can't zoom without it. */
	Promise.withResolvers ??= <T>() => {
		let resolve!: (value: T | PromiseLike<T>) => void, reject!: (reason?: unknown) => void;
		const promise = new Promise<T>((yes, no) => ([resolve, reject] = [yes, no]));
		return { promise, resolve, reject };
	};
</script>

<script lang="ts">
	// Zoom the canvas to the whole flow once the nodes have been measured (the fitView prop can run
	// before the custom nodes have a size, leaving nodes off-screen).
	import { onMount, tick } from 'svelte';
	import { useNodesInitialized, useSvelteFlow, type Node } from '@xyflow/svelte';
	import { isMobile } from '$lib/utils/store.svelte';
	import { isSeen } from '$lib/utils/flowDraft';

	/** A phone starts at the first cards: a whole flow is too small to read there. */
	let { nodes = [] }: { nodes?: Node[] } = $props();
	const fit = () => fitView({ padding: '10%', ...($isMobile && { nodes: [...nodes].sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y).slice(0, 3) }) });

	const { fitView, getZoom } = useSvelteFlow();
	const initialized = useNodesInitialized();
	let done = false;
	$effect(() => {
		if (!initialized.current || done) return;
		done = true;
		setTimeout(fit, 0);
	});
	onMount(() => setTimeout(fit, 150));

	let isHeld = false;
	/** Cards an AI just changed: the view goes there when none of them is in it. Not while the person drags something or types on this page. */
	export async function reveal(ids: string[]) {
		await tick();
		await new Promise((resolve) => setTimeout(resolve, 50)); // a new card has its size then
		const canvas = document.querySelector('.svelte-flow'), page = canvas?.closest('.editor'), field = document.activeElement;
		if (!canvas || !page || isHeld || (document.hasFocus() && page.contains(field) && field?.matches('input, select, textarea, [contenteditable]'))) return;
		const { left, right, bottom, top } = canvas.getBoundingClientRect();
		const from = page.querySelector('.says')?.getBoundingClientRect().bottom ?? top; // "Claude changed 2 cards" stands over the cards
		const cards = ids.flatMap((id) => canvas.querySelector(`.svelte-flow__node[data-id="${CSS.escape(id)}"]`)?.getBoundingClientRect() ?? []);
		if (cards.length && !isSeen({ left, right, top: from, bottom }, cards)) void fitView({ nodes: ids.map((id) => ({ id })), duration: 300, maxZoom: getZoom(), padding: { top: `${Math.round(from - top) + 24}px`, x: '24px', bottom: '48px' } });
	}
</script>

<svelte:window onpointerdowncapture={() => (isHeld = true)} onpointerupcapture={() => (isHeld = false)} onpointercancelcapture={() => (isHeld = false)} />
