<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '$lib/components/obs/overlays/selector/visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SessionWins} on:select={select}>Wins</SelectOption>
	<SelectOption value={CustomElement.SessionLosses} on:select={select}>Losses</SelectOption>
	<SelectOption value={CustomElement.SessionGameNumber} on:select={select}>Games</SelectOption>
	<SelectOption value={CustomElement.SessionRating} on:select={select}>Rating</SelectOption>
</div>
