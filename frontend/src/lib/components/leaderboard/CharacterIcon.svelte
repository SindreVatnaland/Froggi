<script lang="ts">
	interface Props {
		characterId: number;
		imgClass?: string;
		divClass?: string; // TODO: Use actual character data
	}

	let { characterId, imgClass = '', divClass = '' }: Props = $props();

	// TODO: Add usage percentage
</script>

<div class={`flex justify-center items-center ${divClass}`}>
	<img
		class={`aspect-square ${imgClass}`}
		alt="character icon"
		src={`/image/characters/${characterId}/0/stock.png`}
	/>
</div>
