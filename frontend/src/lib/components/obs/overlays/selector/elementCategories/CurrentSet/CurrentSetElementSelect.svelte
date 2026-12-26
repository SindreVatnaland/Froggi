<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.MatchGameMode} description="Local, Direct, Unranked or Ranked" {onselect}>Game mode</SelectOption>
	<SelectOption value={CustomElement.MatchBestOf} description="1, 3 or 5" {onselect}>Best of</SelectOption>
</div>
