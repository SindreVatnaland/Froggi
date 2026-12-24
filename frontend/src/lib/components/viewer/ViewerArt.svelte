<script lang="ts">
	/** One drawing on the game's own scale: an item (itemArt.ts) or what a move does around a body (bodyArt.ts). */
	import { artTransform, inColor, type Art } from '$lib/utils/viewer/shapes';

	export let art: Art;
	/** The player's color, in three tones; null: the drawing's own colors. */
	export let color: string | null = null;
	$: shapes = color ? inColor(art.shapes, color) : art.shapes;
</script>

<g transform={artTransform(art)} opacity={art.opacity}>
	{#each shapes as { d, fill, stroke, width, opacity }}
		<path {d} fill={fill ?? 'none'} {stroke} stroke-width={width} {opacity} stroke-linejoin="round" stroke-linecap="round" />
	{/each}
</g>
