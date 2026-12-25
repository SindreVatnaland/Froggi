<script lang="ts">

	interface Props {
		value?: string;
		label?: string | undefined;
		placeholder?: string | undefined;
		onchange?: (value: string) => void;
	}

	let { value = $bindable(''), label = undefined, placeholder = undefined, onchange }: Props = $props();

</script>

<label class={label ? 'prop' : 'block w-full'}>
	{#if label}<span>{label}</span>{/if}
	<input class="field w-full" type="text" {placeholder} bind:value onchange={() => onchange?.(value)} />
</label>
