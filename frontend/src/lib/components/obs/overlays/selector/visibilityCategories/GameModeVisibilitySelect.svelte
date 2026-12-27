<script lang="ts">
	import SelectOption from './SelectVisibilityOption.svelte';
	import { VisibilityOption, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';

	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
		onselect: (value: VisibilityOption) => void;
	}

	let { selectedVisibilityOption = $bindable(), onselect }: Props = $props();

	const options = [VisibilityOption.GameModeRanked, VisibilityOption.GameModeUnranked, VisibilityOption.GameModeDirect];
</script>

<div class="flex flex-col gap-2">
	{#each options as value (value)}
		<SelectOption {value} selected={selectedVisibilityOption[value]} {onselect} />
	{/each}
</div>
