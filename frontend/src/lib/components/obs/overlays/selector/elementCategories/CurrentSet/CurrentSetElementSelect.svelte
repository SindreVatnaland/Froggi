<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.MatchGameMode} description="Local, Direct, Unranked or Ranked" on:select={select}>Game mode</SelectOption>
	<SelectOption value={CustomElement.MatchBestOf} description="3 or 5" on:select={select}>Best of</SelectOption>
</div>
