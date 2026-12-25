<script lang="ts">
	import { clamp } from 'lodash';

	/**
	 * A number. Writes only when someone changes it: a field that filled itself in once counted as an edit
	 * in the overlay editor, and two saves on their way kept replacing each other.
	 */
	interface Props {
		label?: string | undefined;
		min?: number;
		max?: number;
		step?: number;
		value?: number | null | undefined;
		/** The number inside a text, for CSS: "{0}rem solid". */
		valueConcat?: string;
		stringFormat?: string;
		/** The name stands inside the field, for a few beside each other. */
		inset?: boolean;
		onchange?: (value: number) => void;
	}

	let {
		label = undefined,
		min = 0,
		max = 100,
		step = 1,
		value = $bindable(),
		valueConcat = $bindable(),
		stringFormat = '{0}',
		inset = false,
		onchange
	}: Props = $props();

	const typed = (number: number) => {
		if (number !== clamp(number, min, max)) return; // empty, a minus, or the 2 of 20 where 10 is the least: wait for the rest
		value = number;
		valueConcat = stringFormat.replace('{0}', String(value));
		onchange?.(value);
	};
	/** Leaving the field: the nearest number that fits, or the old one when it is empty. */
	const left = (field: HTMLInputElement) => {
		if (field.valueAsNumber !== value) typed(clamp(field.valueAsNumber, min, max));
		field.value = String(value ?? 0);
	};
</script>

<label class={inset ? 'inset' : 'prop'}>
	{#if label}<span>{label}</span>{/if}
	<input class:field={!inset} type="number" {min} {max} {step} value={value ?? 0} oninput={(e) => typed(e.currentTarget.valueAsNumber)} onchange={(e) => left(e.currentTarget)} />
</label>
