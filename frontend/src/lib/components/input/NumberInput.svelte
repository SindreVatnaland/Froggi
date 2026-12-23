<script lang="ts">
	import { clamp } from 'lodash';
	import { createEventDispatcher } from 'svelte';

	/**
	 * A number. Writes only when someone changes it: a field that filled itself in once counted as an edit
	 * in the overlay editor, and two saves on their way kept replacing each other.
	 */
	export let label: string | undefined = undefined;
	export let min = 0;
	export let max = 100;
	export let step = 1;
	export let value: number | null | undefined = undefined;
	/** The number inside a text, for CSS: "{0}rem solid". */
	export let valueConcat = '';
	export let stringFormat = '{0}';
	/** The name stands inside the field, for a few beside each other. */
	export let inset = false;

	const dispatch = createEventDispatcher<{ change: number }>();
	const typed = (number: number) => {
		if (number !== clamp(number, min, max)) return; // empty, a minus, or the 2 of 20 where 10 is the least: wait for the rest
		value = number;
		valueConcat = stringFormat.replace('{0}', String(value));
		dispatch('change', value);
	};
	/** Leaving the field: the nearest number that fits, or the old one when it is empty. */
	const left = (field: HTMLInputElement) => {
		if (field.valueAsNumber !== value) typed(clamp(field.valueAsNumber, min, max));
		field.value = String(value ?? 0);
	};
</script>

<label class={inset ? 'inset' : 'prop'}>
	{#if label}<span>{label}</span>{/if}
	<input class:field={!inset} type="number" {min} {max} {step} value={value ?? 0} on:input={(e) => typed(e.currentTarget.valueAsNumber)} on:change={(e) => left(e.currentTarget)} />
</label>
