<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption
		description="Current Player Potential Slippi Rating Lost After Match"
		value={CustomElement.SlippiRankChangeRatingDifference}
		{onselect}
	>
		Rating Difference
	</SelectOption>
</div>
