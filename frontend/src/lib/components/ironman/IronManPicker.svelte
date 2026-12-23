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
	<p><b>{title}</b> <span class="note">{all ? `all ${size}` : `${chars.length} of ${size} chosen`}</span></p>
	<div class="screen">
		{#each rows as row}
			<div class="screen-row">
				{#each row as id}
					<button
						class="char"
						class:char--full={full && !chars.includes(id)}
						aria-pressed={chars.includes(id)}
						title={IRONMAN_CHAR_NAMES[id]}
						on:click={() => toggle(id)}
					>
						<img src={icon(id)} alt={IRONMAN_CHAR_NAMES[id]} />
					</button>
				{/each}
			</div>
		{/each}
	</div>
	{#if ordered && chars.length}
		<p><b>Play order</b> <span class="note">drag to change</span></p>
		<div class="order">
			{#each chars as id, i (id)}
				<!-- svelte-ignore a11y-no-static-element-interactions -->
				<div
					class="char char--order"
					class:char--first={i === 0}
					draggable="true"
					on:dragstart={() => (dragged = i)}
					on:dragover|preventDefault
					on:drop={() => drop(i)}
					on:dragend={() => (dragged = null)}
					title={IRONMAN_CHAR_NAMES[id]}
				>
					<img src={icon(id)} alt={IRONMAN_CHAR_NAMES[id]} />
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.picker { display: flex; flex-direction: column; gap: 0.75rem; }
	b { font-weight: 600; }
	.screen { display: flex; flex-direction: column; gap: 0.5rem; padding: 0.5rem 0; }
	.screen-row { display: flex; flex-wrap: wrap; gap: 0.5rem; justify-content: center; }
	.char { padding: 3px; border-radius: 0.25rem; }
	.char:hover:not(.char--full) { background: var(--tint-color); }
	.char[aria-pressed='true'], .char--first, .char--first:hover:not(.char--full) { background: var(--accent-color); box-shadow: 0 0 0 2px var(--secondary-color); }
	.char--full { opacity: 0.3; filter: grayscale(1); cursor: default; }
	.char img { display: block; width: 40px; height: 40px; object-fit: contain; }
	.order { display: flex; flex-wrap: wrap; gap: 0.5rem; padding: 0.5rem; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.char--order { cursor: grab; }
	.char--order img { width: 32px; height: 32px; }
</style>
