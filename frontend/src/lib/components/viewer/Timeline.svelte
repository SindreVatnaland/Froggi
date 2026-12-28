<script lang="ts">
	/** The bar below the game on the live page: pause, 15 seconds back and forward, the line, and live again. */
	import { Pause, Play, RotateCcw, RotateCw } from 'lucide-svelte';
	import { onMount } from 'svelte';

	interface Props {
		/** The game's frames: where the line begins and ends, and which one is seen. */
		from: number;
		to: number;
		at: number;
		live: boolean;
		paused: boolean;
		/** Beside the line while it isn't live: how far behind. */
		note: string;
		/** A phone held upright has room below the game: there it stays, in two rows. */
		upright: boolean;
		/** On screen now: the HUD makes room. */
		shown?: boolean;
		/** Somebody holds the line: the game waits. */
		held?: boolean;
		onseek: (to: number) => void;
		onpause: () => void;
		/** Not for a replay. */
		onlive?: () => void;
	}

	let { from, to, at, live, paused, note, upright, shown = $bindable(true), held = $bindable(false), onseek, onpause, onlive }: Props = $props();

	/** 15 seconds. */
	const STEP = 900;
	const clock = (frames: number) => `${Math.floor(frames / 3600)}:${String(Math.floor(frames / 60) % 60).padStart(2, '0')}`;

	let awake = $state(true);
	let sleep: ReturnType<typeof setTimeout>;
	const wake = () => {
		awake = true;
		clearTimeout(sleep);
		sleep = setTimeout(() => (awake = false), 3000);
	};
	onMount(() => (wake(), () => clearTimeout(sleep)));
	const letGo = () => {
		if (held) wake();
		held = false;
	};
	/** A button that the mouse pressed doesn't keep the keyboard: Space would press it again instead of pausing. */
	const onmousedown = (event: MouseEvent) => (event.target as Element).closest('.timeline button') && event.preventDefault();
	$effect(() => { shown = upright || awake || paused || held; });

	function onkeydown(event: KeyboardEvent) {
		const on = event.target as HTMLElement;
		if (event.altKey || event.ctrlKey || event.metaKey || on.closest?.('textarea, select, [contenteditable], input:not([type="range"])')) return;
		if (event.key === ' ' && !on.closest?.('button, a')) onpause();
		else if (event.key === 'ArrowLeft') onseek(at - STEP);
		else if (event.key === 'ArrowRight') live || onseek(at + STEP);
		else return;
		event.preventDefault();
		wake();
	}
</script>

<!-- A finger only by its tap: on the first one the bar isn't there yet, and nothing in it is pressed. -->
<svelte:window {onkeydown} {onmousedown} onpointermove={(event) => event.pointerType === 'mouse' && wake()} onclick={wake} onfocusin={wake} onpointerup={letGo} onpointercancel={letGo} />

<div class="timeline" class:upright class:shown role="group" aria-label="Timeline">
	<button class="round" aria-label={paused ? 'Play' : 'Pause'} title={paused ? 'Play' : 'Pause'} onclick={onpause}>{#if paused}<Play size={22} />{:else}<Pause size={22} />{/if}</button>
	<button class="round" aria-label="15 seconds back" title="15 seconds back" onclick={() => onseek(at - STEP)}><RotateCcw size={30} strokeWidth={1.25} /><b>15</b></button>
	<input type="range" aria-label="Place in the game" aria-valuetext="{clock(at - from)} of {clock(to - from)}" min={from} max={to} value={at}
		style:--part={(at - from) / Math.max(1, to - from)} onpointerdown={() => (held = true)} oninput={(event) => onseek(event.currentTarget.valueAsNumber)} />
	<button class="round" aria-label="15 seconds forward" title="15 seconds forward" disabled={live} onclick={() => onseek(at + STEP)}><RotateCw size={30} strokeWidth={1.25} /><b>15</b></button>
	<span class="note">{note}</span>
	{#if onlive}<button class="now" aria-pressed={live} onclick={onlive}><span class="dot" class:dot-danger={live}></span>Live</button>{/if}
</div>

<style>
	/* The game is dark in both looks. */
	.timeline {
		--secondary-color: #d1d1d1; --muted-color: #969696; --line-color: #515151; --tint-color: #232323; --danger-color: #f44336;
		position: absolute; inset: auto 0 0; z-index: 1; display: flex; align-items: center; gap: 0.25rem; height: 3.25rem; padding: 0 0.75rem;
		border-top: 1px solid var(--line-color); background: #0b0e13e6; color: var(--secondary-color); touch-action: manipulation;
		opacity: 0; pointer-events: none; transition: opacity 0.2s;
	}
	.shown { opacity: 1; pointer-events: auto; }
	button { flex: none; height: 2.75rem; border-radius: 0.25rem; }
	@media (hover: hover) { button:hover:not(:disabled) { background: var(--tint-color); } }
	button:disabled { opacity: 0.4; }
	.round { position: relative; display: grid; place-items: center; width: 2.75rem; }
	.round b { position: absolute; font-size: 0.625rem; line-height: 1; }
	.now { display: flex; align-items: center; gap: 0.375rem; padding: 0 0.625rem; font-size: 0.8125rem; font-weight: 600; }
	.note { min-width: 5.5rem; text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }

	/* A thin line. What a finger gets hold of is 44 px, the dot in it 14. */
	input {
		flex: 1; min-width: 0; height: 2.75rem; appearance: none; cursor: pointer;
		background: linear-gradient(var(--secondary-color) 0 0) 1.375rem center / calc((100% - 2.75rem) * var(--part)) 2px no-repeat, linear-gradient(var(--line-color) 0 0) center / calc(100% - 2.75rem) 2px no-repeat;
	}
	input::-webkit-slider-thumb { appearance: none; width: 2.75rem; height: 2.75rem; border: 15px solid transparent; border-radius: 50%; background: var(--secondary-color) padding-box; }
	input::-moz-range-thumb { box-sizing: border-box; width: 2.75rem; height: 2.75rem; border: 15px solid transparent; border-radius: 50%; background: var(--secondary-color) padding-box; }

	.upright { flex-wrap: wrap; height: 6.25rem; padding: 0.25rem 0.5rem; }
	.upright input { order: -1; flex-basis: 100%; }
	.upright .note { flex: 1; }
	@media (prefers-reduced-motion: reduce) { .timeline { transition: none; } }
</style>
