<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let selected: any = undefined;
	export let label: string | undefined = undefined;

	const dispatch = createEventDispatcher();
</script>

<label class={label ? 'prop' : 'block w-full'}>
	{#if label}<span>{label}</span>{/if}
	<select class="field w-full" bind:value={selected} on:change={() => dispatch('change', selected)}><slot /></select>
</label>
