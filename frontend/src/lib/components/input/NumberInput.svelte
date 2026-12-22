<script lang="ts">
	import { cloneDeep, isNil } from 'lodash';
	import { createEventDispatcher } from 'svelte';

	export let label: string | undefined = undefined;
	export let max: number = 100;
	export let min: number = 0;
	export let value: number | null;
	export let valueConcat: string = '';
	export let step: number | undefined = undefined;
	export let stringFormat: string = '{0}';
	export let compact: boolean = false;

	$: tempValue = cloneDeep(value) ?? 0;

	const dispatch = createEventDispatcher();

	const fixValue = () => {
		if (tempValue > max) {
			value = max;
			tempValue = max;
		}
		if (tempValue < min) {
			value = min;
			tempValue = min;
		}
		value = tempValue;
		valueConcat = String.format(stringFormat, value);
	};
	$: tempValue, fixValue();

	// `change` = someone typed. Never for a value from outside: the overlay editor saves on it, every save comes
	// back as a new value, and two saves on their way kept replacing each other forever (the element jumped around).
	const typed = () => {
		fixValue();
		dispatch('change', value);
	};
</script>

<div class="w-full">
	{#if label}
		<h1 class="text-secondary-color m-0 {compact ? 'text-[10px] opacity-50' : 'text-sm font-medium'}">{label}</h1>
	{/if}
	<div class="w-full {compact ? 'h-7' : 'h-11'} rounded-md">
		<input
			type="number"
			class="background-primary-color w-full h-full px-2 rounded border-0 bg-transparent border-secondary"
			id="numberInput"
			step={step ?? 1}
			{min}
			{max}
			bind:value={tempValue}
			on:input={typed}
		/>
	</div>
</div>
