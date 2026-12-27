<script lang="ts">
	import { viewerAsset } from '$lib/utils/viewer/assetBase';
	/**
	 * HUD for the live view: Melee's layout (players along the bottom by port, timer + set score on top).
	 * Pure presentational — fed a frame + settings so it works for both the live
	 * page (live stores) and the demo preview.
	 */
	import type { ViewerFrame, ViewerSettings } from '$lib/utils/viewer/renderData';

	interface Props {
		settings: ViewerSettings | null | undefined;
		frame: ViewerFrame | null | undefined;
		p1Name?: string;
		p2Name?: string;
		p1Index?: number;
		p2Index?: number;
		/** By port; without one the names above, else P3 and P4. */
		names?: Record<number, string>;
		/** By port, in ranked games (`ranksByPort`). */
		ranks?: Record<number, { rank: string; rating: number }>;
		/** As the players stand below: `scoreByPort` (utils/sides). */
		score?: number[];
		/** Off for a lighter HUD (highlight replays): no set score, no names — players, percent, stocks, timer. */
		showScore?: boolean;
		showNames?: boolean;
		/** Larger than on /live, for a small window. */
		size?: number;
		/** On a phone held upright one or two players are larger and stand further apart, or nobody can read their names. */
		upright?: boolean;
	}

	let {
		settings,
		frame,
		p1Name = 'Player 1',
		p2Name = 'Player 2',
		p1Index = 0,
		p2Index = 1,
		names = {},
		ranks = {},
		score = [0, 0],
		showScore = true,
		showNames = true,
		size = 1,
		upright = false
	}: Props = $props();

	let width = $state(0);
	let height = $state(0);

	// Melee's layout, centred (like the centred-HUD gecko code): players along the bottom in PORT order,
	// grouped around the middle; stock icons over a big percent; port colours (team colours in doubles).
	const PORT_COLOR = ['#ef4444', '#3b82f6', '#facc15', '#22c55e'];
	const TEAM_COLOR = ['#ef4444', '#3b82f6', '#22c55e'];
	let players = $derived((settings?.players ?? [])
		.filter((p): p is { playerIndex: number; characterId?: number | null; characterColor?: number | null; teamId?: number | null } => p?.playerIndex != null)
		.map((p) => ({
			...p,
			port: p.playerIndex + 1,
			name: names[p.playerIndex] || (p.playerIndex === p1Index ? p1Name : p.playerIndex === p2Index ? p2Name : `P${p.playerIndex + 1}`),
			color: settings?.isTeams && p.teamId != null ? TEAM_COLOR[p.teamId] ?? '#fff' : PORT_COLOR[p.playerIndex] ?? '#fff',
			post: frame?.players?.[p.playerIndex]?.post,
			rank: ranks[p.playerIndex],
		}))
		.sort((a, b) => a.playerIndex - b.playerIndex));

	let big = $derived(upright && players.length < 3 ? 1.5 : 1);
	/** From one player to the next, in hundredths of the game's width. */
	let step = $derived((players.some((p) => p.rank) ? 30 : 22) * big);

	const pct = (post: { percent?: number | null } | null | undefined) =>
		post?.percent != null ? Math.floor(post.percent) : 0;
	const stocks = (post: { stocksRemaining?: number | null } | null | undefined) =>
		Math.max(0, post?.stocksRemaining ?? 0);

	function timeSeconds(startingTimer: number | null | undefined, f: number | null | undefined): number {
		if (!startingTimer) return 480;
		if (!f || f <= 0) return startingTimer;
		return Math.max(0, startingTimer - f / 60);
	}
	let clock = $derived(timeSeconds(settings?.startingTimerSeconds, frame?.frame));
	let clockText = $derived(`${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`);
	/** The last 5 seconds of a timed game: 5 … 1, big in the middle. */
	let countdown = $derived(settings?.startingTimerSeconds && clock > 0 && clock <= 5 ? Math.ceil(clock) : null);
</script>

<!-- --u: a hundredth of the window's shorter side. Measured here and not in cqmin, which the browser in OBS 30 doesn't know. -->
<div class="live-hud-container" bind:clientWidth={width} bind:clientHeight={height} style="--u: {(Math.min(width, height) / 100) * size * big}px; --game: {Math.min(width, (height * 73) / 60)}px">
	<div class="hud-top">
		<div class="hud-timer">{clockText}</div>
		{#if showScore}<div class="hud-score">{score?.[0] ?? 0} – {score?.[1] ?? 0}</div>{/if}
	</div>
	{#if countdown}
		{#key countdown}<div class="hud-countdown">{countdown}</div>{/key}
	{/if}
	<div class="hud-bottom">
		{#each players as p, i (p.playerIndex)}
			<div class="hud-player" style="left: {50 + (i - (players.length - 1) / 2) * step}%; --c: {p.color}">
				<span class="hud-stocks">
					{#each Array(4) as _, i}
						{#if p.characterId != null}
							<img class="stock-icon" class:stock-icon--lost={i >= stocks(p.post)} src={viewerAsset(`/image/characters/${p.characterId}/${p.characterColor ?? 0}/stock.png`)} alt="" />
						{:else}
							<span class="stock-dot" class:stock-dot--on={i < stocks(p.post)}></span>
						{/if}
					{/each}
				</span>
				{#key pct(p.post)}<span class="hud-percent">{pct(p.post)}<span class="hud-pct-sign">%</span></span>{/key}
				{#if showNames}<span class="hud-name">{p.name}</span>{/if}
				{#if p.rank}
					<span class="hud-rank"><img src={viewerAsset(`/image/rank-icons/${p.rank.rank}.svg`)} alt="" />{p.rank.rank === 'UNRANKED' ? 'Unranked' : `${p.rank.rank[0]}${p.rank.rank.slice(1).toLowerCase()} (${Math.round(p.rank.rating)})`}</span>
				{/if}
			</div>
		{/each}
	</div>
</div>

<style>
	/* As large as the live window it's placed in, and not the viewport. */
	.live-hud-container {
		position: absolute; inset: 0; pointer-events: none;
		/* An overlay element's text outline (-webkit-text-stroke) is inherited — on fonts whose glyphs overlap
		   inside (6, 9 …) it draws lines through the numbers. The HUD has its own shadows instead. */
		-webkit-text-stroke: 0;
		/* The look of Froggi's HUD overlays, close to the game's own: white numbers with a black edge and a hard shadow. */
		--edge: 0.05em 0 #000, -0.05em 0 #000, 0 0.05em #000, 0 -0.05em #000, 0.035em 0.035em #000, -0.035em 0.035em #000,
			0.035em -0.035em #000, -0.035em -0.035em #000, 0.1em 0.09em #000;
		font-family: 'Roboto Bold Italic', system-ui, sans-serif; font-weight: 800; font-synthesis: none; color: #fff; line-height: 1; text-shadow: var(--edge);
	}
	.hud-top {
		position: absolute; top: calc(2 * var(--u)); left: 0; right: 0;
		display: flex; flex-direction: column; align-items: center; gap: calc(0.8 * var(--u));
	}
	/* Players stay within a 73:60 (the game's) width in the middle — a wide box doesn't scatter them. */
	.hud-bottom {
		position: absolute; left: 50%; transform: translateX(-50%); width: var(--game);
		bottom: calc(2.5 * var(--u)); height: calc(15 * var(--u));
	}
	.hud-player {
		position: absolute; bottom: 0; transform: translateX(-50%);
		display: flex; flex-direction: column; align-items: center; gap: calc(0.4 * var(--u));
	}
	.hud-name {
		font-size: calc(var(--name, 2.4) * var(--u)); color: var(--c); padding: 0.15em 0.2em; text-shadow: var(--edge);
		max-width: 9.2em; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
	}
	.hud-rank { display: flex; align-items: center; gap: 0.35em; font-size: calc(var(--name, 2.4) * var(--u)); white-space: nowrap; }
	.hud-rank img { width: 1.6em; height: 1.6em; }
	.hud-percent {
		font-size: calc(7 * var(--u)); text-shadow: var(--edge);
		display: inline-block; transform-origin: center; animation: pct-pop 0.32s ease-out;
	}
	.hud-pct-sign { font-size: 0.55em; text-shadow: var(--edge); }
	.hud-stocks { display: flex; gap: calc(0.5 * var(--u)); }
	.stock-icon { width: calc(2.6 * var(--u)); height: calc(2.6 * var(--u)); object-fit: contain; }
	.stock-icon--lost { opacity: 0.2; filter: grayscale(1); }
	.stock-dot { width: calc(1.4 * var(--u)); height: calc(1.4 * var(--u)); border-radius: 50%; background: rgba(255,255,255,0.15); }
	.stock-dot--on { background: var(--c); box-shadow: 0 0 calc(1.2 * var(--u)) var(--c); }
	.hud-timer {
		font-size: calc(5 * var(--u)); font-variant-numeric: tabular-nums; text-shadow: var(--edge);
	}
	.hud-score {
		font-size: calc(3 * var(--u)); font-variant-numeric: tabular-nums; text-shadow: var(--edge);
	}

	.hud-countdown {
		position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%);
		font-size: calc(18 * var(--u)); text-shadow: var(--edge);
		animation: countdown-pop 1s ease-out forwards;
	}
	@keyframes countdown-pop {
		0% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
		15% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
		80% { opacity: 1; }
		100% { transform: translate(-50%, -50%) scale(0.9); opacity: 0; }
	}

	/* Quick pop + shake when the percent changes (re-mounted via {#key}). */
	@keyframes pct-pop {
		0% { transform: scale(1); }
		25% { transform: scale(1.28) translateX(calc(-0.5 * var(--u))); }
		50% { transform: scale(1.16) translateX(calc(0.5 * var(--u))); }
		75% { transform: scale(1.08) translateX(calc(-0.3 * var(--u))); }
		100% { transform: scale(1); }
	}
</style>
