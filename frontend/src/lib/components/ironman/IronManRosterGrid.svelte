<script lang="ts">
	import { scale } from 'svelte/transition';
	import { backOut } from 'svelte/easing';
	import type { IronManRoster, IronManSettings } from '$lib/models/types/ironman';
	import { IRONMAN_CHAR_NAMES, IRONMAN_CHAR_FALLBACK } from '$lib/models/types/ironman';

	// A player's characters. In colour: still to play. Faded: won with (✓) or out (✕). A yellow frame: the one to play.
	interface Props {
		roster: IronManRoster;
		settings: IronManSettings;
		isLocal?: boolean;
		/** The friend's characters stay hidden until they have been played. */
		obscured?: boolean;
		variant?: IronManSettings['variant'];
		/** The character in the game that runs. */
		activeGameCharId?: number | null;
		/** Width of an icon ("6cqmin"). By the number of characters when it is null. */
		iconSizeOverride?: string | null;
		cols?: number | null;
		/** Mark the character that is next. Off when they can be played in any order. */
		showActiveMarker?: boolean;
	}

	let {
		roster,
		settings,
		isLocal = true,
		obscured = false,
		variant = 'standard',
		activeGameCharId = null,
		iconSizeOverride = null,
		cols = null,
		showActiveMarker = true
	}: Props = $props();

	type Slot = IronManRoster['slots'][number];
	const icon = (id: number) => `/image/characters/css/${IRONMAN_CHAR_FALLBACK[id] ?? id}.png`;

	let count = $derived(roster.slots.length);
	let size = $derived(iconSizeOverride ?? (count <= 8 ? '52px' : count <= 13 ? '46px' : count <= 18 ? '40px' : '36px'));
	let gridCols = $derived(cols ?? (count <= 8 ? count : Math.ceil(count / (count <= 16 ? 2 : 3))));

	let isHidden = $derived((slot: Slot, i: number) => obscured && !isLocal && slot.characterId !== activeGameCharId
		&& (variant === 'standard' ? !slot.depleted : !slot.completed && i > roster.currentIndex));
	let isNow = $derived((slot: Slot, i: number) =>
		slot.characterId === activeGameCharId || (showActiveMarker && i === roster.currentIndex && !slot.depleted && !slot.completed));
	let mark = $derived((slot: Slot) =>
		variant !== 'standard' ? (slot.completed ? '✓' : '')
			: slot.depleted ? '✕'
			: slot.stocksRemaining > 0 && slot.stocksRemaining < settings.stocksPerChar ? String(slot.stocksRemaining)
			: '');
</script>

<div class="roster" style="grid-template-columns: repeat({gridCols}, max-content); --size: {size}">
	{#each roster.slots as slot, i (slot.characterId)}
		{@const hidden = isHidden(slot, i)}
		{@const sign = hidden ? '' : mark(slot)}
		<div
			class="slot"
			class:slot--now={!hidden && isNow(slot, i)}
			class:slot--gone={sign === '✓' || sign === '✕'}
			title={hidden ? 'Hidden' : IRONMAN_CHAR_NAMES[slot.characterId] ?? ''}
			in:scale|global={{ duration: 280, delay: i * 30, start: 0.5, easing: backOut }}
		>
			{#if hidden}
				<span class="hidden-char">?</span>
			{:else}
				<img src={icon(slot.characterId)} alt={IRONMAN_CHAR_NAMES[slot.characterId] ?? ''} />
				{#if sign}<span class="mark" in:scale|global={{ duration: 260, start: 2, easing: backOut }}>{sign}</span>{/if}
			{/if}
		</div>
	{/each}
</div>

<style>
	.roster { display: grid; gap: 4px; justify-content: center; }
	.slot { position: relative; width: var(--size); height: var(--size); font-size: calc(var(--size) * 0.27); }
	img { width: 100%; height: 100%; object-fit: contain; transition: opacity 0.25s, filter 0.25s; }
	.slot--gone img { opacity: 0.3; filter: grayscale(1); }
	.slot--now::after {
		content: '';
		position: absolute;
		inset: 0;
		border: 0.15em solid var(--secondary-color);
		border-radius: 0.3em;
		box-shadow: inset 0 0 0 0.2em var(--accent-color);
	}
	.mark {
		position: absolute;
		right: 0;
		bottom: 0;
		display: grid;
		place-items: center;
		width: 1.4em;
		height: 1.4em;
		border: 1px solid var(--secondary-color);
		border-radius: 50%;
		background: var(--primary-color);
		color: var(--secondary-color);
		font-weight: 700;
		line-height: 1;
	}
	.hidden-char {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		border: 1px solid var(--line-color);
		border-radius: 0.3em;
		background: var(--primary-color);
		color: var(--muted-color);
		font-size: 1.6em;
		font-weight: 600;
	}
</style>
