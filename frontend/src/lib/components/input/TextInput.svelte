<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let value = '';
	export let label: string | undefined = undefined;
	export let placeholder: string | undefined = undefined;

	const dispatch = createEventDispatcher<{ change: string }>();
</script>

<label class={label ? 'prop' : 'block w-full'}>
	{#if label}<span>{label}</span>{/if}
	<input class="field w-full" type="text" {placeholder} bind:value on:change={() => dispatch('change', value)} />
</label>
