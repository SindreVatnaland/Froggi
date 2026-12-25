<script lang="ts">
	import { gameFrame, gameSettings } from '$lib/utils/store.svelte';
	import { ownerColor } from '$lib/utils/viewer/renderData';

	interface Props {
		/** The editor's preview: two places on Battlefield, one on the ground and one on a platform. */
		example?: boolean;
	}

	let { example = false }: Props = $props();

	const EXAMPLE = [{ port: 0, x: -35, y: 0 }, { port: 1, x: 39, y: 27 }];
	// Everybody who is in the game right now. In doubles somebody without stocks isn't.
	let spots = $derived(example ? EXAMPLE : Object.entries($gameFrame?.players ?? {}).flatMap(([port, player]) => (player?.post ? [{ port: Number(port), x: player.post.positionX ?? 0, y: player.post.positionY ?? 0 }] : [])));
</script>

<!-- A dot for each player, in the color the live view draws them in: their port's, in doubles their team's. -->
{#each spots as { port, x, y } (port)}
	<circle cx={x} cy={y + 5} r="5" fill={ownerColor(port, example ? null : $gameSettings)} />
{/each}
