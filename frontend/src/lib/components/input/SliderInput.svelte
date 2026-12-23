<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	export let min = 0;
	export let max = 1;
	export let step = 0.01;
	export let value: number = 0;
	export let valueConcat: string = '';
	export let stringFormat: string = '{0}';
	export let label: string | undefined = undefined;

	const dispatch = createEventDispatcher();

	function handleChange(value: number) {
		dispatch('change', value);
	}

	const updateConcatValue = (value: number) => {
		valueConcat = String.format(stringFormat, value);
	};
	$: updateConcatValue(value);
</script>

<label>
	{#if label}{label}{/if}
	<input type="range" {step} {min} {max} bind:value on:change={() => handleChange(value)} />
</label>

<style>
	label { display: block; width: 100%; font-size: 0.8125rem; font-weight: 600; }
	input { display: block; width: 100%; height: 2rem; accent-color: var(--secondary-color); cursor: pointer; }
</style>
