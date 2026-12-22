<script lang="ts">
	import { electronEmitter, flows } from '$lib/utils/store.svelte';
	import type { OverlayWarning } from '$lib/utils/overlayWarnings';
	import { uniqBy } from 'lodash';

	/** What is wrong with an element or a layer (utils/overlayWarnings.ts), with the fix beside it when it is a flow that is off. */
	export let warnings: OverlayWarning[];

	function turnOn(id: string) {
		const flow = $flows.find((f) => f.id === id);
		if (flow) $electronEmitter.emit('FlowSave', { ...flow, enabled: true });
	}
</script>

{#each uniqBy(warnings, 'text') as { text, flow }}
	<p>
		⚠
		{#if flow}
			Nothing plays here yet: your flow <a class="underline font-bold" href={`/obs/flows/${flow.id}`}>{flow.name}</a> is off.
			<button class="btn border-secondary px-1.5 whitespace-nowrap" on:click={() => turnOn(flow.id)}>Turn on</button>
		{:else}
			{text}
		{/if}
	</p>
{/each}
