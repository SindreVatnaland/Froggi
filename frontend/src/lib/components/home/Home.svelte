<script lang="ts">
	import { ratingHistory, ratingOf } from '$lib/utils/playerRankHelper';
	import { currentPlayer, recentGames, sessionStats, dolphinState, obsConnection, obsProcessStatus, isAuthorized, isElectron, isMobile, urls } from '$lib/utils/store.svelte';
	import { obsStatus, OBS_STATUS_TEXT } from '$lib/utils/obsStatus';
	import { ConnectionState } from '$lib/models/enum';
	import type { GameStats } from '$lib/models/types/slippiData';
	import { gameKind, getWinnerSide } from '$lib/utils/gamePredicates';
	import { sidesOf } from '$lib/utils/sides';
	import { characterNameByExternalId, stageNameByExternalId } from '$lib/models/constants/ids';
	import { Settings, Gamepad2, BookOpen, ChevronRight, Clapperboard, Layers, Lock, Monitor, Radio } from 'lucide-svelte';
	import { needsPassword, PHONE_PAGES } from '$lib/utils/pages';
	import PhoneAsks from '$lib/components/chat/PhoneAsks.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { bmcOpen } from '$lib/components/bmc/BuyMeACoffeeModal.svelte';
	import Cup from '$lib/components/bmc/Cup.svelte';
	import LiveShareCard from '$lib/components/LiveShareCard.svelte';
	import ReplayDemo from '$lib/components/viewer/ReplayDemo.svelte';

	// Player / rank
	let player = $derived($currentPlayer?.rank?.current);
	let connected = $derived($dolphinState === ConnectionState.Connected);
	let rankIcon = $derived(player?.rank?.toUpperCase() ?? 'UNRANKED');

	// Session delta
	let sessionStart = $derived($sessionStats?.startRankStats);
	let sessionCurrent = $derived($sessionStats?.currentRankStats);
	let ratingDelta = $derived(sessionCurrent && sessionStart
		? +(sessionCurrent.rating - sessionStart.rating).toFixed(1) : null);
	let sessionWins   = $derived(sessionCurrent && sessionStart ? sessionCurrent.wins   - sessionStart.wins   : null);
	let sessionLosses = $derived(sessionCurrent && sessionStart ? sessionCurrent.losses - sessionStart.losses : null);

	// Rank history sparkline
	let sparkPoints = $derived(ratingHistory(player));
	function buildSparkPath(pts: number[]): string {
		if (pts.length < 2) return '';
		const W = 80, H = 28, pad = 2;
		const min = Math.min(...pts), max = Math.max(...pts);
		const range = max - min || 1;
		const x = (i: number) => pad + (i / (pts.length - 1)) * (W - pad * 2);
		const y = (v: number) => H - pad - ((v - min) / range) * (H - pad * 2);
		return pts.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
	}
	let sparkPath = $derived(buildSparkPath(sparkPoints));
	let sparkTrend = $derived(sparkPoints.length >= 2
		? sparkPoints[sparkPoints.length - 1] - sparkPoints[sparkPoints.length - 2]
		: 0);

	// Recent games (desktop only)
	let games = $derived($recentGames.slice(-10));
	/** A game as this player sees it. By connect code: the port can change from game to game. */
	let seen = $derived((game: GameStats) => {
		const sides = sidesOf(game).map(([player]) => player);
		const code = $currentPlayer?.connectCode;
		const at = sides.findIndex((p) => (code && p?.connectCode ? p.connectCode === code : p?.playerIndex === $currentPlayer?.playerIndex));
		const mine = at < 0 ? 0 : at;
		const winner = getWinnerSide(game, $recentGames), tie = gameKind($recentGames, $recentGames.indexOf(game)) === 'tie';
		return { mine: sides[mine]?.characterId ?? null, opponent: sides[1 - mine], result: tie ? 'Tie' : at < 0 || winner === undefined ? '' : winner === mine ? 'Won' : 'Lost' };
	});
	const MODE_LABEL: Record<string, string> = { ranked: 'Ranked', unranked: 'Unranked', direct: 'Direct', local: 'Local' };
	const stageName = (id: number | null | undefined) => id == null ? '' : (stageNameByExternalId[id] ?? `Stage ${id}`);
	const charName = (id: number | null | undefined) => id == null ? '?' : (characterNameByExternalId[id] ?? `Char ${id}`);
	function timeAgo(ts: Date | null): string {
		if (!ts) return '';
		const m = Math.floor((Date.now() - new Date(ts).getTime()) / 60000);
		if (m < 1) return 'just now';
		if (m < 60) return `${m} min ago`;
		const h = Math.floor(m / 60);
		return h < 24 ? `${h} h ago` : `${Math.floor(h / 24)} d ago`;
	}

	// Quick nav. A phone has fewer pages (utils/pages.ts), and those in its bar aren't here again.
	const nav = [
		{ label: 'Minigames',  icon: Gamepad2, path: '/minigames',     desc: 'Bingo and Iron Man' },
		{ label: 'Stream',     icon: Monitor,  path: '/obs',           desc: 'Overlays, dashboard, automation' },
		{ label: 'Overlays',   icon: Layers,   path: '/obs/overlay',   desc: 'How they look now' },
		{ label: 'Highlights', icon: Clapperboard, path: '/obs/highlights', desc: 'Your best moments' },
		{ label: 'Share live game', icon: Radio, path: '',             desc: 'Friends watch in their browser' },
		{ label: 'Tutorials',  icon: BookOpen, path: '/obs/tutorial',  desc: 'Step by step' },
		{ label: 'Settings',   icon: Settings, path: '/settings',      desc: $isMobile ? 'Password and updates' : 'Password, updates, AI' },
	].filter(({ path }) => !path || ($isMobile ? PHONE_PAGES.some((p) => p.path === path) : !['/obs/overlay', '/obs/highlights'].includes(path)));

	// Live game modal
	let showLive = $state(false);
	function openLiveView() {
		window.open(`${$isElectron ? $urls?.local ?? '' : ''}/live?nonav=1`, 'froggi-live', 'width=1000,height=620,menubar=no,toolbar=no');
	}
	let obsState = $derived(obsStatus($obsConnection, $obsProcessStatus?.running));
</script>

<div class="home" class:window={$isElectron}>
	<header>
		{#if connected && player}
			<img class="rank" src="/image/rank-icons/{rankIcon}.svg" alt={rankIcon} />
			<span class="who"><b>{player.displayName ?? ''}</b><span class="note">{player.connectCode ?? ''}</span></span>
			<dl>
				<div><dt>Rating</dt><dd>{ratingOf(player)?.toFixed(0) ?? '-'}</dd></div>
				<div><dt>Rank</dt><dd>{player.rank ?? '?'}</dd></div>
				<div><dt>This season</dt><dd>{player.wins ?? 0}W {player.losses ?? 0}L</dd></div>
				{#if sessionWins !== null}<div><dt>Session</dt><dd>{sessionWins}W {sessionLosses}L</dd></div>{/if}
				{#if ratingDelta !== null}<div><dt>This session</dt><dd>{ratingDelta > 0 ? '+' : ''}{ratingDelta}</dd></div>{/if}
				{#if sparkPath}
					<div title="Your rating across seasons">
						<dt>History</dt>
						<svg viewBox="0 0 80 28" preserveAspectRatio="none"><path d={sparkPath} class:down={sparkTrend < 0} /></svg>
					</div>
				{/if}
			</dl>
		{:else}
			<span class="dot" class:dot-ok={connected}></span>
			<span class="note">{connected ? 'Connected' : $isElectron ? 'Waiting for the game…' : 'Waiting for the host to start a game…'}</span>
		{/if}
	</header>

	<div class="body">
		{#if $isElectron}
			<PhoneAsks />
			<h1 class="heading">Recent games</h1>
			{#if games.length}
				<div class="frame games">
					{#each games as game}
						{@const { mine, opponent, result } = seen(game)}
						{@const theirs = opponent?.characterId ?? null}
						{@const mode = game.settings?.matchInfo?.mode ?? null}
						<div class="row">
							<span class="result"><span class="dot" class:dot-ok={result === 'Won'} class:dot-danger={result === 'Lost'}></span> {result}</span>
							{#if mine != null}<img src="/image/characters/css/{mine}.png" alt={charName(mine)} title={charName(mine)} />{/if}
							{#if theirs != null}<span class="note">vs</span><img src="/image/characters/css/{theirs}.png" alt={charName(theirs)} title={charName(theirs)} />{/if}
							<span class="grow"><b>{opponent?.displayName || opponent?.connectCode || 'Unknown'}</b><span class="note">{stageName(game.settings?.stageId)}</span></span>
							{#if mode}<span class="tag">{MODE_LABEL[mode] ?? mode}</span>{/if}
							<span class="when">{#if game.score?.length}<b>{game.score[0]}-{game.score[1]}</b>{/if}<span class="note">{timeAgo(game.timestamp)}</span></span>
						</div>
					{/each}
				</div>
			{:else}
				<p class="note">Games from this session show up here.</p>
			{/if}
		{/if}

		<!-- In Froggi's window at the bottom, so the games above get the room. -->
		<nav class:below={$isElectron}>
			{#each nav as item}
				{@const locked = needsPassword(item.path) && !$isAuthorized}
				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<svelte:element this={item.path ? 'a' : 'button'} class="tile" class:locked href={item.path || undefined} onclick={() => !item.path && (showLive = true)}>
					<item.icon size={20} strokeWidth={1.5} />
					<span class="grow"><b>{item.label}</b><span class="note">{item.desc}</span></span>
					{#if locked}<Lock size={16} aria-label="Needs the host password" />{/if}
				</svelte:element>
			{/each}
			<button class="tile bmc" onclick={() => bmcOpen.set(true)}>
				<Cup />
				<span class="grow"><b>Buy me a coffee</b><span class="note">Support Froggi</span></span>
			</button>
			<a class="tile obs" class:locked={!$isAuthorized} href={$isMobile ? '/obs/dashboard' : $obsConnection?.state === ConnectionState.Connected ? '/obs' : '/obs/setup'}>
				<span class="dot" class:dot-ok={$obsConnection?.state === ConnectionState.Connected}></span>
				<span class="grow"><b>OBS</b><span class="note">{obsState === 'notSetUp' ? 'Not set up yet' : OBS_STATUS_TEXT[obsState]}</span></span>
				{#if $isAuthorized}<ChevronRight size={16} />{:else}<Lock size={16} aria-label="Needs the host password" />{/if}
			</a>
		</nav>
	</div>
</div>

<Modal open={showLive} onclose={() => (showLive = false)}>
	<div class="dialog live">
		<p class="dialog-title">Share your live game</p>
		<div class="preview"><ReplayDemo camera="live" hud /></div>
		<p class="note">What your friends see, up to five at a time</p>
		{#if $isAuthorized}<LiveShareCard />{/if}
		<div class="dialog-actions">
			{#if !$isMobile}<button class="btn" onclick={openLiveView}>Open it in a window</button>{/if}
			<button class="btn btn-main" onclick={() => (showLive = false)}>Done</button>
		</div>
	</div>
</Modal>

<style>
	.home { display: flex; flex-direction: column; min-height: calc(100dvh - var(--bar, 0rem)); font-size: 0.875rem; line-height: 1.45; }
	.window { height: 100dvh; } /* the games scroll inside it */
	header { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; padding: 0.625rem 1.25rem; border-bottom: 1px solid var(--line-color); }
	.rank { width: 2rem; height: 2rem; }
	.who { display: flex; flex-direction: column; }
	b { display: block; font-weight: 600; }
	dl { display: flex; flex-wrap: wrap; gap: 0.25rem 1.25rem; margin-left: auto; }
	dt { color: var(--muted-color); font-size: 0.75rem; }
	dd { font-weight: 600; font-variant-numeric: tabular-nums; }
	svg { width: 5rem; height: 1.25rem; overflow: visible; }
	path { fill: none; stroke: var(--success-color); stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; vector-effect: non-scaling-stroke; }
	.down { stroke: var(--danger-color); }

	.body { flex: 1; display: flex; flex-direction: column; width: 100%; max-width: 45rem; min-height: 0; margin: 0 auto; padding: 1.25rem 0.75rem; }
	.games { min-height: 0; overflow-y: auto; }
	.games .row { min-height: 0; padding-block: 0.375rem; }
	.games img { width: 1.5rem; height: 1.5rem; object-fit: contain; }
	.result { display: flex; align-items: center; gap: 0.5rem; width: 3.5rem; }
	.when { min-width: 5rem; text-align: right; }
	.games .grow { overflow-wrap: anywhere; }
	@media (max-width: 480px) { /* the names get what is left on a phone */
		.games .row { gap: 0.375rem; }
		.result { gap: 0.25rem; width: 2.5rem; }
		.when { min-width: 0; }
	}

	nav { display: grid; grid-template-columns: repeat(auto-fit, minmax(12.5rem, 1fr)); gap: 0.5rem; }
	.below { margin-top: auto; padding-top: 1.25rem; }
	.tile { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 0.875rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; text-align: left; }
	.tile:hover { background: var(--tint-color); }
	.tile .grow { flex: 1; }
	.obs { grid-column: 1 / -1; padding-block: 0.5rem; }
	.obs .grow { display: flex; align-items: baseline; gap: 0.5rem; }
	.bmc:hover, .bmc:focus-visible { background: none; } /* it fills with coffee instead (app.css) */
	.bmc:hover .note, .bmc:focus-visible .note { color: inherit; }

	.live { width: min(90cqw, 29rem); overflow-y: auto; }
	.preview { flex: none; aspect-ratio: 16 / 9; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.375rem; }
</style>
