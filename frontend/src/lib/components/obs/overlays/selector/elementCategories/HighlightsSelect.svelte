<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();
	const select = (e: CustomEvent<CustomElement>) => dispatch('select', e.detail);
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGameHighlightVideo} description="A picture or video, from a file or from a flow. The same moment on every screen." on:select={select}>Media</SelectOption>
	<SelectOption value={CustomElement.HighlightReplay} description="Highlights drawn again from the replays, without OBS. A flow chooses which." on:select={select}>Highlight replay</SelectOption>
</div>
