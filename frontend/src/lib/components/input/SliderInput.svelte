<script lang="ts">
	interface Props {
		label: string;
		/** 0 to 1 */
		value: number;
		onchange: (value: number) => void;
	}

	let { label, value = $bindable(), onchange }: Props = $props();
</script>

<label>
	{label}
	<input type="range" step="0.01" min="0" max="1" bind:value onchange={() => onchange(value)} />
</label>

<style>
	label { display: block; width: 100%; font-size: 0.8125rem; font-weight: 600; }
	input { display: block; width: 100%; height: 2rem; accent-color: var(--secondary-color); cursor: pointer; }
</style>
