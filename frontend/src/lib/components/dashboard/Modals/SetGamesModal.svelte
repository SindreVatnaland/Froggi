<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { stageNameByExternalId } from '$lib/models/constants/ids';
	import { orderTeams, TEAM_COLORS } from '$lib/utils/teams';
	import type { ReplaySummary } from '$lib/models/types/slippiData';
	import type { KeyedPlayer } from '$lib/utils/playerIdentity';
	import { continueSetAcrossSessions, currentPlayers, electronEmitter, gameSettings, recentReplays } from '$lib/utils/store.svelte';
	import { flip } from 'svelte/animate';
	import { places, slide } from '$lib/utils/places.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// Advanced set fixes: who is who (doubles: colour + port per player, for the running game or the
	// last finished one) and loading the latest replays as the set's games (after a restart / new session).
	interface Props {
		open: boolean;
		/** Player/Team 1 and 2 as the dashboard shows them. */
		names: string[];
	}

	let { open = $bindable(), names }: Props = $props();

	type Row = KeyedPlayer & { port: number; teamId: number | null; characterId?: number | null };
	const colourName = (id: number) => TEAM_COLORS[id] ?? 'team';
	const portsOf = (teamId: number) => players.filter((p) => (p.teamId ?? 0) === teamId);

	/** Put identity `key` on `target`'s port; whoever was there takes the old port's identity. */
	function moveTo(row: Row, target: Row | undefined) {
		if (!target || target.playerIndex === row.playerIndex) return;
		const keys: Record<number, string> = Object.fromEntries(players.map((p) => [p.playerIndex, p.froggiKey ?? '']));
		keys[target.playerIndex] = row.froggiKey!;
		keys[row.playerIndex] = target.froggiKey ?? '';
		$electronEmitter.emit('SetPlayerKeys', keys);
	}
	const pickColour = (row: Row, teamId: number) => moveTo(row, portsOf(teamId)[0]);
	const pickPort = (row: Row, playerIndex: number) => moveTo(row, players.find((p) => p.playerIndex === playerIndex));

	// The two of each team, the first one in front (currentPlayers: team 1, 2, 1, 2).
	const member = (i: number) => {
		const p = $currentPlayers?.[i];
		return p?.port && { name: p.displayName || p.connectCode || `Port ${p.port}`, port: p.port, characterId: p.characterId };
	};
	let teams = $derived([0, 1].map((team) => [member(team), member(team + 2)]));
	const members = [0, 1].map((team) => places(() => teams[team].map((p) => (p ? p.port : undefined))));
	const swap = (kind: 'team1' | 'team2') => $electronEmitter.emit('SwapSides', kind);

	let renewed = $state(false);
	const newCode = () => {
		$electronEmitter.emit('StrikeNewCode');
		renewed = true;
	};

	// Load previous games
	let showReplays = $state(false);
	let selected = $state(new Set<string>());
	const listReplays = () => {
		showReplays = true;
		selected = new Set();
		$electronEmitter.emit('RecentReplaysRequest');
	};
	const toggle = (path: string) => {
		const next = new Set(selected);
		next.has(path) ? next.delete(path) : next.add(path);
		selected = next;
	};
	// Sides of the loaded set: the earliest picked game decides who is Player/Team 1 (default: lower
	// port / the team with the lowest port) — the host can swap before loading so the score lands on the right side.
	let swapLoaded = $state(false);
	function sidesOf(r: ReplaySummary): [ReplaySummary['players'], ReplaySummary['players']] {
		if (r.isTeams) {
			const teams = orderTeams(r.players);
			return [teams[0]?.players ?? [], teams[1]?.players ?? []];
		}
		const byPort = [...r.players].sort((a, b) => a.port - b.port);
		return [[byPort[0]].filter(Boolean), [byPort[1]].filter(Boolean)];
	}
	const stocksText = (n: number | null) => (n == null ? '' : n > 0 ? '●'.repeat(n) : '✕');

	const load = () => {
		$electronEmitter.emit('LoadSetGames', [...selected], continueNext, swapLoaded);
		open = false;
		showReplays = false;
		swapLoaded = false;
	};
	const time = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '');
	const TEAM_HEX: Record<number, string> = { 0: '#ef4444', 1: '#3b82f6', 2: '#22c55e' };
	let players = $derived((($gameSettings?.players ?? []).filter(Boolean) as Row[]).sort((a, b) => a.playerIndex - b.playerIndex));
	let rows = $derived(players.filter((p) => p.froggiKey).sort((a, b) => (a.froggiKey ?? '').localeCompare(b.froggiKey ?? '')));
	let colours = $derived([...new Set(players.map((p) => p.teamId ?? 0))].sort());
	let isTeams = $derived(!!$gameSettings?.isTeams);
	let continueNext = $derived($continueSetAcrossSessions);
	let earliest = $derived($recentReplays.filter((r) => selected.has(r.path)).sort((a, b) => a.path.localeCompare(b.path))[0] as ReplaySummary | undefined);
	let earliestSides = $derived(earliest ? sidesOf(earliest) : null);
	let shownSides = $derived(earliestSides ? (swapLoaded ? [earliestSides[1], earliestSides[0]] : earliestSides) : null);

	watch(() => open, (now) => {
		if (now) renewed = false;
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 36rem); overflow-y: auto;">
		<p class="dialog-title">More for this set</p>

		{#if $gameSettings?.isTeams && rows.length}
			<section>
				<p class="heading">Players in this game</p>
				<div class="frame">
					{#each rows as row (row.froggiKey)}
						<div class="row">
							<span class="swatch" style:background={TEAM_HEX[row.teamId ?? 0]}></span>
							<b class="grow">{row.froggiKey}</b>
							<select class="field capitalize" aria-label="Color" value={row.teamId ?? 0} onchange={(e) => pickColour(row, Number(e.currentTarget.value))}>
								{#each colours as c}<option value={c}>{colourName(c)}</option>{/each}
							</select>
							<select class="field" aria-label="Port" value={row.playerIndex} onchange={(e) => pickPort(row, Number(e.currentTarget.value))}>
								{#each portsOf(row.teamId ?? 0) as p}<option value={p.playerIndex}>Port {p.port}</option>{/each}
							</select>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		{#if isTeams}
			<section>
				<p class="heading">Teams</p>
				<div class="frame">
					{#each names as name, i}
						<div class="row">
							<span class="note">Team {i + 1}</span>
							<span class="grow">
								<b>{name}</b>
								<span class="players">
									{#each members[i].keys as key, at (key)}
										{@const p = teams[i][at]}
										<span class="player" animate:flip={slide}>{#if p}{#if p.characterId != null}<img src="/image/characters/css/{p.characterId}.png" alt="" />{/if}{p.name}{/if}</span>
									{/each}
								</span>
							</span>
							<button class="btn" disabled={!teams[i][0] || !teams[i][1]} onclick={() => swap(i ? 'team2' : 'team1')}>Swap its players</button>
						</div>
					{/each}
				</div>
			</section>
		{/if}

		<section>
			<p class="heading">Phones</p>
			<div class="frame">
				<div class="row">
					<span class="grow note">{renewed ? 'The old code and links no longer work' : 'After a new code the old one and its links stop working'}</span>
					<button class="btn" disabled={renewed} onclick={newCode}>{renewed ? 'Done' : 'New QR code'}</button>
				</div>
			</div>
		</section>

		<section>
			<p class="heading">Load games into the set</p>
			{#if !showReplays}
				<button class="btn" onclick={listReplays}>Show the latest 10 replays</button>
			{:else}
				<div class="frame">
					{#each $recentReplays as r (r.path)}
						<label class="row">
							<span class="note">{time(r.startAt)}</span>
							<span class="grow">
								<b>{stageNameByExternalId[r.stageId ?? -1] ?? 'Stage'}</b>
								<span class="players">
									{#each r.players as p}
										<span class="player" class:won={p.won} style:border-color={r.isTeams ? TEAM_HEX[p.teamId ?? 0] : 'transparent'}>
											{#if p.characterId != null}<img src="/image/characters/css/{p.characterId}.png" alt="" />{/if}{p.tag}
											{#if p.stocks != null}<span class="stocks" title="Stocks left">{stocksText(p.stocks)}</span>{/if}
										</span>
									{/each}
								</span>
							</span>
							<input type="checkbox" class="switch" checked={selected.has(r.path)} onchange={() => toggle(r.path)} />
						</label>
					{:else}
						<p class="row note">No replays found. Check the replay folder in the Slippi Launcher.</p>
					{/each}
				</div>
			{/if}
		</section>

		{#if showReplays}
			{#if shownSides && earliest}
				<section>
					<p class="heading">Sides in these games</p>
					<div class="frame">
						{#each shownSides as side, i (swapLoaded ? 1 - i : i)}
							<div class="row" animate:flip={slide}>
								<span class="note">{earliest.isTeams ? 'Team' : 'Player'} {i + 1}</span>
								<span class="players grow">
									{#each side as p (p.playerIndex)}
										<span class="player won" style:border-color={earliest.isTeams ? TEAM_HEX[p.teamId ?? 0] : 'transparent'}>
											{#if p.characterId != null}<img src="/image/characters/css/{p.characterId}.png" alt="" />{/if}{p.tag}
											{#if p.stocks != null}<span class="stocks">{stocksText(p.stocks)}</span>{/if}
										</span>
									{/each}
								</span>
							</div>
						{/each}
						<div class="row">
							<button class="btn" disabled={!shownSides[0].length || !shownSides[1].length} onclick={() => (swapLoaded = !swapLoaded)}>Swap sides</button>
						</div>
					</div>
				</section>
			{/if}
			<div class="frame">
				<label class="row">
					<span class="grow">Keep the score in the next Slippi session</span>
					<input type="checkbox" class="switch" bind:checked={continueNext} />
				</label>
			</div>
		{/if}

		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Close</button>
			{#if showReplays}
				<button class="btn btn-main" disabled={!selected.size} onclick={load}>
					Load {selected.size || ''} game{selected.size === 1 ? '' : 's'}
				</button>
			{/if}
		</div>
	</div>
</Modal>

<style>
	/* The colour the team has in the game. */
	.swatch { flex: none; width: 0.5625rem; height: 0.5625rem; border-radius: 50%; }
	.players { display: flex; flex-wrap: wrap; gap: 0.25rem 0.75rem; }
	.player { display: inline-flex; align-items: center; gap: 0.25rem; border-bottom: 2px solid transparent; color: var(--muted-color); font-size: 0.8125rem; }
	.won { color: var(--secondary-color); font-weight: 600; }
	.player img { width: 1rem; height: 1rem; }
	.stocks { font-size: 0.75rem; color: var(--muted-color); }
</style>
