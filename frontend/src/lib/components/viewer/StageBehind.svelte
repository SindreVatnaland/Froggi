<script lang="ts">
	import { viewerAsset } from '$lib/utils/viewer/assetBase';

	/** Behind a drawn game: the picture of its stage, blurred and darker, in the whole box, which cuts it (overflow: hidden). A stage without a picture: the dark ground alone. */
	interface Props {
		stageId: number | null | undefined;
	}

	let { stageId }: Props = $props();

	/** Half their light is enough for most pictures. These are dark themselves: nothing of them would be left. */
	const LIGHT: Record<number, number> = { 3: 0.8, 12: 0.8, 15: 1.25, 18: 0.8, 30: 1.1, 31: 1.25, 32: 1.1 };

	let width = $state(0);
	let height = $state(0);
</script>

<div class="behind" bind:clientWidth={width} bind:clientHeight={height}>
	{#if stageId && stageId > 0}
		<div class="layer">
			<div class="picture" style="--blur: {Math.max(width, height) * 0.0065}px; --light: {LIGHT[stageId] ?? 0.5}; background-image: url({viewerAsset(`/image/stages/${stageId}.png`)})"></div>
		</div>
	{/if}
</div>

<style>
	/* The box cuts it, so it reaches a pixel further: nothing shines through between the ground and the box's border. */
	.behind { position: absolute; inset: -1px; background: #0b0e13; }
	/* will-change: a layer of its own, so the blur is drawn once and not with every frame of the game. */
	.layer { height: 100%; overflow: hidden; will-change: transform; }
	/* A background and not an <img>: a stage without a picture must not show the sign of a broken one. */
	.picture { width: 100%; height: 100%; background-position: center; background-size: cover; filter: blur(var(--blur)) brightness(var(--light)) saturate(1.25); transform: scale(1.06); }
	/* The game lies on top of it. */
	.behind + :global(svg) { position: absolute; inset: 0; }
	/* The picture fills the box, so the thin lines around the game's zone would only be lines across it. */
	.behind + :global(svg .viewer-stage rect) { display: none; }
</style>
