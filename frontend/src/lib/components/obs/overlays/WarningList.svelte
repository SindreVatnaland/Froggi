<script lang="ts">
	import { electronEmitter, flows } from '$lib/utils/store.svelte';
	import type { OverlayWarning } from '$lib/utils/overlayWarnings';
	import FlowSwitch from '$lib/components/flows/FlowSwitch.svelte';
	import { uniqBy } from 'lodash';

	/** What is wrong with an element or a layer (utils/overlayWarnings.ts), with the fix beside it when it is a flow that is off. */
	interface Props {
		warnings: OverlayWarning[];
	}

	let { warnings }: Props = $props();
</script>

{#each uniqBy(warnings, 'text') as { text, flow }}
	{@const off = flow && $flows.find((f) => f.id === flow.id)}
	<div>
		⚠
		{#if off}
			{text.split(':')[0]}: your flow <a class="underline font-bold" href={`/obs/flows/${off.id}`}>{off.name}</a> is off.
			<FlowSwitch flow={off} set={(enabled) => $electronEmitter.emit('FlowSave', { ...off, enabled })}>Turn on</FlowSwitch>
		{:else}
			{text}
		{/if}
	</div>
{/each}
