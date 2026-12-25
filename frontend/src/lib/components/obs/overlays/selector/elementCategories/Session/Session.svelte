<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '$lib/components/obs/overlays/selector/visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.SessionWins} {onselect}>Wins</SelectOption>
	<SelectOption value={CustomElement.SessionLosses} {onselect}>Losses</SelectOption>
	<SelectOption value={CustomElement.SessionGameNumber} {onselect}>Games</SelectOption>
	<SelectOption value={CustomElement.SessionRating} {onselect}>Rating</SelectOption>
</div>
