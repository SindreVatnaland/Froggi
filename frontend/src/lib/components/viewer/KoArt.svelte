<script lang="ts" module>
	import type { KoKind } from '$lib/utils/viewer/koEffects';
	import type { ViewerPlayerState } from '$lib/utils/viewer/renderData';
	import type { Art } from '$lib/utils/viewer/shapes';

	/** A KO on the frame that is shown. */
	export interface KoNow {
		key: number;
		kind: KoKind;
		/** The state it began with: the same object as long as it lasts. */
		start: ViewerPlayerState;
		frame: number;
		/** Frames into the drawing (below 0: a star KO still flies). */
		age: number;
		/** No frame comes after this one. */
		last: boolean;
		color: string;
		at: Omit<Art, 'shapes'>;
	}
</script>

<script lang="ts">
	/**
	 * The explosions and stars of GameStateRender, and the clock that finishes them when no frame comes any more. A root of their own:
	 * Svelte holds everything still in a part that leaves, and an overlay's scene leaves right after the KO that ends the game.
	 */
	import ViewerArt from './ViewerArt.svelte';
	import { koArt } from '$lib/utils/viewer/koEffects';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		kos: KoNow[];
		/** A game being played: nobody says that it stops in the middle (somebody quit, Dolphin was closed, a pause). */
		live: boolean;
		/** A KO goes on after the last frame, or is done. */
		onending: (now: boolean) => void;
	}

	let { kos, live, onending }: Props = $props();

	let frame = $derived(kos[0]?.frame);
	/** Live: no frame for half a second. */
	let quiet = $state(false);
	/** Frames gone by since the last one that came: what is left of a KO then runs on the clock. */
	let after = $state(0);
	/** Live, how far each KO has got: a paused game that goes on still has the part that ran on the clock, and nobody explodes twice. */
	const reached = new WeakMap<ViewerPlayerState, number>();
	let drawn = $derived(kos.flatMap(({ key, kind, start, age, last, color, at }) => {
		const onClock = last || (quiet && age >= 0);
		let now = onClock ? age + after : age;
		if (live) reached.set(start, (now = Math.max(now, reached.get(start) ?? now)));
		const shapes = koArt(kind, now);
		return shapes.length ? [{ key, onClock, color, art: { ...at, shapes } }] : [];
	}));
	let ending = $derived(drawn.some((ko) => ko.onClock));

	watch(() => frame, () => {
		after = 0;
		quiet = false;
		if (!live || frame === undefined) return;
		const silence = setTimeout(() => { quiet = true; }, 500);
		return () => clearTimeout(silence);
	});
	watch(() => ending, (now) => onending(now));
	$effect(() => {
		void frame;
		if (!ending) return;
		const from = performance.now();
		let raf = requestAnimationFrame(function step(now) {
			after = Math.max(0, Math.floor(((now - from) * 60) / 1000));
			raf = requestAnimationFrame(step);
		});
		return () => cancelAnimationFrame(raf);
	});
</script>

{#each drawn as { key, art, color } (key)}
	<ViewerArt {art} {color} />
{/each}
