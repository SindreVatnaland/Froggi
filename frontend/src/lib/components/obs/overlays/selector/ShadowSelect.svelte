<script lang="ts">
	import ColorInput from '$lib/components/input/ColorInput.svelte';
	import NumberInput from '$lib/components/input/NumberInput.svelte';
	import type { Shadow } from '$lib/models/types/overlay';

	interface Props {
		value: Shadow;
	}

	let { value = $bindable() }: Props = $props();
</script>

{#if value}
	<ColorInput bind:value={value.color} label="Shadow" />
	<div class="prop">
		<span class="note">px</span>
		<div class="insets">
			<NumberInput inset label="Size" max={50} bind:value={value.spread} />
			<NumberInput inset label="X" min={-50} max={50} bind:value={value.x} />
			<NumberInput inset label="Y" min={-50} max={50} bind:value={value.y} />
		</div>
	</div>
{/if}
