<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGameHighlightVideo} description="A picture or video, from a file or from a flow. The same moment on every screen." {onselect}>Media</SelectOption>
	<SelectOption value={CustomElement.HighlightReplay} description="Highlights drawn again from the replays, without OBS. A flow chooses which." {onselect}>Highlight replay</SelectOption>
</div>
