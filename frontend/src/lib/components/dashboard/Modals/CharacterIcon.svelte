<script lang="ts">
	import type { Character } from '$lib/models/enum';

	interface Props {
		characterId: Character | undefined | null;
		objectFit?: 'contain' | 'cover';
		class?: string;
	}

	let { characterId, objectFit = 'contain', class: _class = '' }: Props = $props();

	// TODO: Include colors
</script>

<div class={`w-full h-full flex ${_class}`}>
	<img
		class="h-full w-full aspect-video"
		style={`object-fit: ${objectFit};`}
		src={`/image/characters/${characterId}/0/stock.png`}
		alt="custom"
	/>
</div>
