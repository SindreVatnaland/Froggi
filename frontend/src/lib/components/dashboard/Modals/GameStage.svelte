<script lang="ts">
	import type { Stage } from '@slippi/slippi-js';

	interface Props {
		objectFit?: 'contain' | 'cover';
		stageId: Stage | undefined | null;
		class: string;
	}

	let { objectFit = 'contain', stageId, class: _class }: Props = $props();
</script>

<div class={`w-full h-full flex ${_class} overflow-hidden`}>
	<img
		class="w-full h-full aspect-video"
		style={`object-fit: ${objectFit};`}
		src={`/image/stages/${stageId}.png`}
		alt="stage"
	/>
</div>
