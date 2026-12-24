<script lang="ts">
	// Zoom the canvas to the whole flow once the nodes have been measured (the fitView prop can run
	// before the custom nodes have a size, leaving nodes off-screen).
	import { onMount } from 'svelte';
	import { useNodesInitialized, useSvelteFlow, type Node } from '@xyflow/svelte';
	import { isMobile } from '$lib/utils/store.svelte';

	/** A phone starts at the first cards: a whole flow is too small to read there. */
	export let nodes: Node[] = [];
	const fit = () => fitView({ padding: 0.25, ...($isMobile && { nodes: [...nodes].sort((a, b) => a.position.x - b.position.x || a.position.y - b.position.y).slice(0, 3) }) });

	const { fitView } = useSvelteFlow();
	const initialized = useNodesInitialized();
	let done = false;
	$: if ($initialized && !done) {
		done = true;
		setTimeout(fit, 0);
	}
	onMount(() => setTimeout(fit, 150));
</script>
