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
	import { onMount } from 'svelte';
	import { useNodesInitialized, useSvelteFlow, type Node } from '@xyflow/svelte';
	import { isMobile } from '$lib/utils/store.svelte';

	/** A phone starts at the first cards: a whole flow is too small to read there. */
	let { nodes = [] }: { nodes?: Node[] } = $props();
	const fit = () => fitView({ padding: '10%', ...($isMobile && { nodes: [...nodes].sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y).slice(0, 3) }) });

	const { fitView } = useSvelteFlow();
	const initialized = useNodesInitialized();
	let done = false;
	$effect(() => {
		if (!initialized.current || done) return;
		done = true;
		setTimeout(fit, 0);
	});
	onMount(() => setTimeout(fit, 150));
</script>
