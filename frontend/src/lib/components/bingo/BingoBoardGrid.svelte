<script lang="ts">
	import type { BingoControlledLine, BingoTile } from '$lib/models/types/bingo';
	import { scale } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import { quintOut, backOut } from 'svelte/easing';
	import { tooltip } from 'svooltip';
	import { breakable, fitText } from '$lib/utils/fitText';

	// A bingo card: ink on paper, and a round stamp on every tile that is done. Yellow is yours, the muted one is the
	// friend's. It has no background of its own: whatever it lies on gives it paper (--primary-color).
	interface Props {
		tiles: BingoTile[];
		size: number;
		role?: string;
		localWinTiles?: Set<number>;
		oppWinTiles?: Set<number>;
		/** Row Control: the rows and columns somebody holds. */
		localControlledLines?: BingoControlledLine[];
		oppControlledLines?: BingoControlledLine[];
		/** Dev version: the left half of a tile completes it for me, the right half for the friend. */
		devMode?: boolean;
		/** Tiles on their way out after a win. */
		exitingBoxIndices?: Set<number>;
		isLocalWinner?: boolean;
		/** The tiles come in one by one. */
		animateEntry?: boolean;
		ondevsimulate?: (instanceId: string, player: 'local' | 'opponent') => void;
	}

	let {
		tiles,
		size,
		role = 'solo',
		localWinTiles = new Set(),
		oppWinTiles = new Set(),
		localControlledLines = [],
		oppControlledLines = [],
		devMode = false,
		exitingBoxIndices = new Set(),
		isLocalWinner = false,
		animateEntry = false,
		ondevsimulate
	}: Props = $props();


	const CHAR_FALLBACK: Record<number, number> = { 19: 18 };
	const charIcon = (id: number) => `/image/characters/css/${CHAR_FALLBACK[id] ?? id}.png`;

	let lines = $derived([
		...localControlledLines.map((line) => ({ ...line, who: 'local' })),
		...oppControlledLines.map((line) => ({ ...line, who: 'opponent' })),
	]);

	// Text, pictures and stamps go by the size of a tile: the board fits a phone, a stream or a black bar beside the game.
	let width = $state(0);
	let height = $state(0);
	let tileSize = $derived(Math.min(width, height) / size);
	/** `room`: the part of the tile's height the text may take. Tiles that aren't square use their longer side too. */
	let fontSize = $derived((text: string, room: number) =>
		fitText(text, (width / size) * 0.8, (height / size) * room, (Math.sqrt(width * height) / size) * 0.16));

	function charLabelPrefix(label: string): string {
		const idx = label.lastIndexOf(' as ');
		if (idx >= 0) return label.slice(0, idx) + ' as';
		return label;
	}

	/** My own progress on a tile that is still open for me. */
	const counts = (tile: BingoTile) => tile.hasProgress && !tile.completed && (role === 'solo' || tile.completedBy !== 'opponent');
	const pct = (tile: BingoTile) => (tile.target > 0 ? Math.min(100, (tile.progress / tile.target) * 100) : 0);
	const frozenForMe = (tile: BingoTile) => role === 'solo' || (role === 'host' ? !tile.frozenForOpponent : !!tile.frozenForOpponent);

	function handleClick(e: MouseEvent, instanceId: string) {
		if (!devMode) return;
		const el = e.currentTarget as HTMLElement;
		ondevsimulate?.(instanceId, e.offsetX < el.offsetWidth / 2 ? 'local' : 'opponent');
	}

	let now = $state(Date.now());
	let hasFrozen = $derived(tiles.some((tile) => tile.frozen && tile.frozenUntil));

	$effect(() => {
		if (!hasFrozen) return;
		now = Date.now();
		const clock = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(clock);
	});
</script>

<div class="board" style="--cols:{size};--tile:{tileSize}px" bind:clientWidth={width} bind:clientHeight={height}>
	{#if lines.length}
		<div class="grid lines">
			{#each lines as line (line.who + line.type + line.index)}
				<div
					class="line line--{line.who}"
					style={line.type === 'row' ? `grid-row:${line.index + 1};grid-column:1/-1` : `grid-row:1/-1;grid-column:${line.index + 1}`}
					in:scale|global={{ duration: 300, start: 0.9 }}
				></div>
			{/each}
		</div>
	{/if}
	<div class="grid tiles">
		{#each tiles as tile, i (tile.instanceId)}
			{@const leaves = exitingBoxIndices.has(i)}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
			<div
				class="tile"
				class:tile--won={localWinTiles.has(i)}
				class:tile--lost={oppWinTiles.has(i) && !localWinTiles.has(i)}
				class:tile--rises={leaves && isLocalWinner}
				class:tile--falls={leaves && !isLocalWinner}
				class:tile--frozen={tile.frozen}
				class:tile--frozen-for-me={tile.frozen && frozenForMe(tile)}
				class:tile--dev={devMode}
				use:tooltip={{ content: tile.description, placement: 'top', delay: [400, 0] }}
				onclick={(e) => handleClick(e, tile.instanceId)}
				animate:flip={{ duration: 250, easing: quintOut }}
				in:scale|global={animateEntry
					? { delay: i * 35, duration: 220, start: 0.3, easing: backOut }
					: { duration: 0 }}
			>
				{#if tile.completedBy}
					<div class="stamp stamp--{tile.completedBy}" in:scale|global={{ duration: 260, start: 1.5, easing: backOut }}></div>
				{/if}
				{#key tile.challengeId}
					<div class="inner" in:scale|global={{ duration: animateEntry ? 220 : 0, start: 0.7 }}>
						{#if tile.challengeId === 'win_with_character' && tile.params.characterId != null}
							{@const prefix = tile.target <= 1 ? 'Win as' : charLabelPrefix(tile.label)}
							<span class="label" style="font-size:{fontSize(prefix, 0.3)}px">{prefix}</span>
							<img src={charIcon(tile.params.characterId)} alt="" class="char" class:char--large={tile.target <= 1} />
						{:else}
							{@const label = breakable(tile.label)}
							<span class="label" style="font-size:{fontSize(label, counts(tile) ? 0.64 : 0.82)}px">{label}</span>
						{/if}
					</div>
				{/key}
				{#if counts(tile)}
					<div class="progress" style="width:{pct(tile)}%"></div>
					{#if tile.challengeId !== 'win_with_character' || tile.target > 1}
						<span class="count">{tile.progress}/{tile.target}</span>
					{/if}
				{/if}
				{#if tile.frozen}
					{@const seconds = tile.frozenUntil ? Math.max(0, Math.ceil((tile.frozenUntil - now) / 1000)) : 0}
					<div class="ice" in:scale|global={{ duration: 260, start: 1.2 }}>
						<span>❄</span>
						{#if seconds > 0}<span class="seconds">{seconds}s</span>{/if}
					</div>
				{/if}
				{#if devMode}
					<div class="half half--left"></div>
					<div class="half half--right"></div>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	.board {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border: 1px solid var(--secondary-color);
		border-radius: 0.375rem;
		color: var(--secondary-color);
		font-size: calc(var(--tile) * 0.13);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
		grid-auto-rows: minmax(0, 1fr);
		width: 100%;
		height: 100%;
	}

	/* A line that is won or held: the paper under it takes the colour. */
	.lines { position: absolute; inset: 0; grid-template-rows: repeat(var(--cols), minmax(0, 1fr)); }
	.line, .tile--won::before, .tile--lost::before { background: var(--accent-color); opacity: 0.38; }
	.line--opponent, .tile--lost::before { background: var(--line-color); }
	.tile--won::before, .tile--lost::before { content: ''; position: absolute; inset: 0; }

	.tiles { position: relative; }
	.tile {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: inset -1px -1px 0 var(--line-color);
	}

	.stamp { position: absolute; inset: 0; width: calc(var(--tile) * 0.86); height: calc(var(--tile) * 0.86); margin: auto; border-radius: 50%; background: var(--accent-color); } /* round on every tile, also a wide one */
	.stamp--opponent { background: var(--line-color); }
	.stamp--both { background: linear-gradient(90deg, var(--accent-color) 50%, var(--line-color) 50%); }

	.inner {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.2em;
		width: 100%;
		padding: 0 9%; /* inside the stamp */
	}
	.label { font-weight: 600; line-height: 1.2; text-align: center; overflow-wrap: break-word; }
	.char { width: calc(var(--tile) * 0.46); height: calc(var(--tile) * 0.46); object-fit: contain; image-rendering: pixelated; }
	.char--large { width: calc(var(--tile) * 0.62); height: calc(var(--tile) * 0.62); }

	.progress { position: absolute; bottom: 0; left: 0; height: max(2px, calc(var(--tile) * 0.03)); background: var(--secondary-color); transition: width 0.4s ease-out; }
	.count {
		position: absolute;
		bottom: 0.4em;
		font-size: calc(var(--tile) * 0.11);
		font-weight: 500;
		color: var(--muted-color);
		font-variant-numeric: tabular-nums;
	}

	.ice {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		background: rgba(112, 188, 228, 0.35);
		font-size: 1.8em;
		line-height: 1.1;
		pointer-events: none;
	}
	.seconds { font-size: 0.7em; font-weight: 700; font-variant-numeric: tabular-nums; }
	.tile--frozen .inner { opacity: 0.5; }
	.tile--frozen-for-me .inner { opacity: 0.2; }

	.tile--rises { animation: rises 0.35s ease-in forwards; }
	.tile--falls { animation: falls 0.35s ease-in forwards; }
	@keyframes rises { to { opacity: 0; transform: translateY(-120px) scale(0.6); } }
	@keyframes falls { to { opacity: 0; transform: translateY(120px) scale(0.6); } }

	.tile--dev { cursor: pointer; }
	.half { position: absolute; top: 0; bottom: 0; width: 50%; pointer-events: none; opacity: 0; }
	.half--left { left: 0; background: var(--accent-color); }
	.half--right { right: 0; background: var(--line-color); }
	.tile--dev:hover .half { opacity: 0.25; }
</style>
