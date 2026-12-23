<script lang="ts">
	import { IRONMAN_CHARS, IRONMAN_CHAR_NAMES, IRONMAN_CHAR_FALLBACK } from '$lib/models/types/ironman';

	/** The chosen characters, in play order. */
	export let chars: number[];
	export let size: number;
	/** They are played in this order: shown below, and moved by dragging. */
	export let ordered: boolean = false;
	export let title: string = 'Your characters';

	// As on Melee's own character select screen.
	const rows = [[0, 9], [9, 19], [19, 26]].map(([from, to]) => IRONMAN_CHARS.slice(from, to));
	const icon = (id: number) => `/image/characters/css/${IRONMAN_CHAR_FALLBACK[id] ?? id}.png`;

	$: all = size === IRONMAN_CHARS.length;
	$: if (all && chars.length !== size) chars = [...IRONMAN_CHARS];
	$: if (chars.length > size) chars = chars.length === IRONMAN_CHARS.length ? [] : chars.slice(0, size);
	$: full = chars.length >= size;

	function toggle(id: number) {
		if (all) return;
		if (chars.includes(id)) chars = chars.filter((char) => char !== id);
		else if (!full) chars = [...chars, id];
	}

	let dragged: number | null = null;
	function drop(at: number) {
		if (dragged === null) return;
		const next = chars.filter((_, i) => i !== dragged);
		next.splice(at, 0, chars[dragged]);
		chars = next;
		dragged = null;
	}
</script>

<div class="picker">
	<p class="dash-label">{title}: {all ? `all ${size}` : `${chars.length} of ${size}`}</p>
	<div class="char-rows">
		{#each rows as row}
			<div class="char-row">
				{#each row as id}
					<button
						class="char-btn"
						class:char-btn--selected={chars.includes(id)}
						class:char-btn--full={full && !chars.includes(id)}
						aria-pressed={chars.includes(id)}
						title={IRONMAN_CHAR_NAMES[id]}
						on:click={() => toggle(id)}
					>
						<img src={icon(id)} alt={IRONMAN_CHAR_NAMES[id]} class="char-btn-img" />
					</button>
				{/each}
			</div>
		{/each}
	</div>
	{#if ordered && chars.length}
		<div class="order-strip-wrap">
			<span class="order-strip-label">Play order (drag to change)</span>
			<div class="order-strip">
				{#each chars as id, i (id)}
					<!-- svelte-ignore a11y-no-static-element-interactions -->
					<div
						class="order-slot"
						class:order-slot--first={i === 0}
						draggable="true"
						on:dragstart={() => (dragged = i)}
						on:dragover|preventDefault
						on:drop={() => drop(i)}
						on:dragend={() => (dragged = null)}
						title={IRONMAN_CHAR_NAMES[id]}
					>
						<img src={icon(id)} alt={IRONMAN_CHAR_NAMES[id]} class="order-icon" />
						{#if i === 0}<span class="order-badge">1st</span>{/if}
					</div>
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.char-rows {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 1rem 0.75rem;
	}

	.char-row {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		justify-content: center;
	}

	.char-btn {
		border-radius: 6px;
		padding: 2px;
		opacity: 0.4;
		transition: opacity 0.15s, box-shadow 0.15s, background 0.15s;
		background: transparent;
		border: none;
	}

	.char-btn:hover:not(.char-btn--full) {
		opacity: 0.75;
	}

	.char-btn--selected {
		opacity: 1;
		box-shadow: 0 0 0 2px var(--secondary-color);
		background: color-mix(in srgb, var(--secondary-color) 10%, transparent);
	}

	.char-btn--full {
		opacity: 0.15;
		cursor: not-allowed;
	}

	.order-strip-wrap {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.order-strip-label {
		font-size: 0.65rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		opacity: 0.4;
	}

	.order-strip {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		padding: 0.4rem 0.25rem;
		border-radius: 0.375rem;
		background: color-mix(in srgb, var(--secondary-color) 4%, transparent);
		border: 1px solid color-mix(in srgb, var(--secondary-color) 15%, transparent);
	}

	.order-slot {
		position: relative;
		border-radius: 6px;
		padding: 3px;
		cursor: grab;
		transition: opacity 0.12s, box-shadow 0.12s;
		user-select: none;
	}

	.order-slot:hover {
		background: color-mix(in srgb, var(--secondary-color) 10%, transparent);
	}

	.order-slot--first {
		box-shadow: 0 0 0 2px #fbbf24;
	}

	.order-icon {
		width: 32px;
		height: 32px;
		object-fit: contain;
		display: block;
	}

	.order-badge {
		position: absolute;
		bottom: 1px;
		right: 2px;
		font-size: 0.5rem;
		font-weight: 700;
		color: #fbbf24;
		text-shadow: 0 0 3px #000;
		line-height: 1;
	}

	.char-btn-img {
		width: 40px;
		height: 40px;
		object-fit: contain;
		display: block;
	}
</style>
