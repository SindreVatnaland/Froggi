<script lang="ts">
	import { onDestroy } from 'svelte';
	import GameStateRender from '$lib/components/viewer/GameStateRender.svelte';
	import { toViewerState, type ViewerFrame, type ViewerSettings } from '$lib/utils/viewer/renderData';

	// Preview of the KOs in the game drawing (utils/viewer/koEffects.ts): one of two Foxes dies the way the button says.
	// Pause it, slow it down or pull the slider: a frame looks the same however you got there.
	const KOS = [
		{ label: 'Left', state: 1, x: -224, y: 40 },
		{ label: 'Right', state: 2, x: 224, y: 60 },
		{ label: 'Down', state: 0, x: -60, y: -108 },
		{ label: 'Up', state: 3, x: 40, y: 200 },
		{ label: 'Star', state: 4, x: 20, y: 190 },
	];
	const STAGES = [[31, 'Battlefield'], [32, 'Final Destination'], [8, "Yoshi's Story"], [28, 'Dream Land']] as const;
	const SPEEDS = [[1, 'Full speed'], [0.25, 'Quarter'], [0.1, 'Tenth']] as const;
	const BEGINS = 12;
	/** The second one dies this many frames later, on the other side. */
	const LATER = 9;

	let ko = $state.raw(KOS[0]);
	let both = $state(false);
	let light = $state(false);
	let port = $state(1);
	let stageId = $state(31);
	let camera: 'live' | 'static' = $state('live');
	let speed = $state(1);
	let playing = $state(false);
	let at = $state(0);

	/** As long as Melee keeps them away. */
	let gone = $derived(ko.state === 4 ? 176 : 60);
	let end = $derived(BEGINS + LATER + gone + 10);
	const ports = $derived([port, (port + 1) % 4]);
	const post = (who: number, frame: number) => {
		const t = frame - BEGINS - who * LATER, dead = t >= 0 && t < gone && (!who || both), side = who ? -1 : 1;
		return {
			playerIndex: ports[who], internalCharacterId: 1, actionStateCounter: 1, stocksRemaining: 3, facingDirection: -side,
			...(dead ? { actionStateId: who && ko.state % 3 ? 3 - ko.state : ko.state, positionX: ko.x * side, positionY: ko.y } : { actionStateId: 14, positionX: 30 * side, positionY: 0.01 }),
		};
	};
	let frame = $derived({ frame: at, players: Object.fromEntries(ports.map((i, who) => [i, { post: post(who, at), pre: {} }])) } as ViewerFrame);
	let settings = $derived({ stageId, isTeams: false, players: ports.map((playerIndex) => ({ playerIndex, characterId: 2 })) } as ViewerSettings);
	const getStateOnFrame = (i: number, n: number) => (n < 0 ? undefined : toViewerState(post(ports.indexOf(i), n), undefined, n));

	let raf = 0;
	const stop = () => { cancelAnimationFrame(raf); playing = false; };
	function play(from = at < end ? at : 0) {
		stop();
		playing = true;
		const began = performance.now();
		raf = requestAnimationFrame(function step(now) {
			at = Math.min(end, from + Math.max(0, Math.floor(((now - began) * 60 * speed) / 1000)));
			if (at < end) raf = requestAnimationFrame(step);
			else playing = false;
		});
	}
	onDestroy(stop);
</script>

<main class="flex justify-center p-4">
	<div class="w-full max-w-5xl flex flex-col gap-3">
		<div class="flex flex-wrap gap-3 items-center">
			<div class="choices">
				{#each KOS as k (k.label)}<button class="choice" aria-pressed={ko === k} onclick={() => { ko = k; play(0); }}>{k.label}</button>{/each}
			</div>
			<label class="flex gap-2 items-center"><input type="checkbox" class="switch" bind:checked={both} />Two at once</label>
			<label class="flex gap-2 items-center"><input type="checkbox" class="switch" bind:checked={light} />Light</label>
			<select class="field" bind:value={port} aria-label="Color">{#each [0, 1, 2, 3] as i (i)}<option value={i}>Player {i + 1}</option>{/each}</select>
			<select class="field" bind:value={stageId} aria-label="Stage">{#each STAGES as [id, label] (id)}<option value={id}>{label}</option>{/each}</select>
			<select class="field" bind:value={camera} aria-label="Camera"><option value="live">Live camera</option><option value="static">Whole stage</option></select>
		</div>
		<div class="w-full aspect-video rounded overflow-hidden" style={light ? 'background: #f3ead7; --stage-color: #555' : 'background: #0b0e13; --stage-color: #d1d1d1'}>
			<GameStateRender {settings} {frame} {getStateOnFrame} {camera} />
		</div>
		<div class="flex gap-3 items-center">
			<button class="btn" onclick={() => (playing ? stop() : play())}>{playing ? 'Pause' : 'Play'}</button>
			<input class="flex-1" type="range" min="0" max={end} bind:value={at} oninput={stop} aria-label="Frame" />
			<div class="choices">
				{#each SPEEDS as [s, label] (s)}<button class="choice" aria-pressed={speed === s} onclick={() => { speed = s; if (playing) play(); }}>{label}</button>{/each}
			</div>
		</div>
	</div>
</main>
