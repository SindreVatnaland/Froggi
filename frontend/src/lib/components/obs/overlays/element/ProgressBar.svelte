<script lang="ts">
	import type { GridContentItemStyle } from '$lib/models/types/overlay';

	/** How far a player is in Bingo or Iron Man, as a bar. The element's own fill and border go around it. */
	interface Props {
		style: GridContentItemStyle;
		done: number;
		goal: number;
		/** The friend's, in the color their tiles have on the Bingo board. */
		theirs: boolean;
	}

	let { style, done, goal, theirs }: Props = $props();
</script>

<div class="w-full h-full" style={style.cssValue}>
	<div class="bar">
		<div class="done" class:theirs style="width:{goal ? Math.min(100, (done / goal) * 100) : 0}%"></div>
	</div>
</div>

<style>
	.bar {
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--secondary-color);
		border-radius: 999px;
		background: var(--primary-color);
	}

	.done {
		height: 100%;
		background: var(--accent-color);
		transition: width 0.4s ease;
	}

	.theirs {
		background: var(--line-color);
	}
</style>
