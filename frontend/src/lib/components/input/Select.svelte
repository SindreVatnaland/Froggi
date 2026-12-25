<script lang="ts">

	interface Props {
		selected?: any;
		label?: string | undefined;
		children?: import('svelte').Snippet;
		onchange?: (value: any) => void;
	}

	let { selected = $bindable(undefined), label = undefined, children, onchange }: Props = $props();

</script>

<label class={label ? 'prop' : 'block w-full'}>
	{#if label}<span>{label}</span>{/if}
	<select class="field w-full" bind:value={selected} onchange={() => onchange?.(selected)}>{@render children?.()}</select>
</label>
