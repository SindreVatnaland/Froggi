<script lang="ts">
	import { afterUpdate, onMount } from 'svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import type { StartggSet } from '$lib/models/types/startgg';
	import { SET_CALLED, SET_STARTED, entrantOf } from '$lib/utils/startgg';
	import { winnersKnown } from '$lib/utils/strikeSides';
	import { setWinnerOf } from '$lib/utils/strikeStageStatus';
	import { electronEmitter, isAuthorized, isElectron, startgg, strikeState } from '$lib/utils/store.svelte';

	/** Opens the dialog for the token (Froggi's window only). */
	export let connect: () => void;

	// start.gg is only asked while somebody has this on screen.
	const look = () => {
		if (($isElectron || $isAuthorized) && document.visibilityState === 'visible') $electronEmitter.emit('StartggLook');
	};
	onMount(() => {
		look();
		document.addEventListener('visibilitychange', look);
		const timer = setInterval(look, 30_000);
		return () => {
			document.removeEventListener('visibilitychange', look);
			clearInterval(timer);
		};
	});
	// Just connected: its tournaments and sets come at once. (Not at every news from start.gg: that would never end.)
	let connected = false;
	$: if (!!$startgg?.user !== connected) {
		connected = !connected;
		look();
	}

	$: link = $startgg?.link;
	$: running = !!link && !link.done;
	$: s = $strikeState;
	$: inSet = !!s && s.phase !== 'lobby' && s.phase !== 'setComplete';
	$: place = $startgg?.places.find((p) => p.value === $startgg?.follow)?.label;

	const versus = (set: StartggSet) => set.entrants.map((e) => e.name).join(' vs ');
	const about = (set: StartggSet) => [set.event, set.round, set.bestOf ? `best of ${set.bestOf}` : ''].filter(Boolean).join(', ');
	/** Where it is played, when the list has them from everywhere. */
	const where = (set: StartggSet) => ($startgg?.follow ? '' : set.stream ? `Stream ${set.stream}` : set.station ? `Station ${set.station}` : '');
	const STATE: Record<number, string> = { [SET_STARTED]: 'Started', [SET_CALLED]: 'Called' };
	const games = (n: number) => (n === 1 ? '1 game sent' : `${n} games sent`);
	const nameOf = (set: StartggSet, id: string | null) => set.entrants.find((e) => e.id === id)?.name ?? '';

	// Who won: the games tell, or the host did. Without either the first game nobody named a winner for has to be cleared up.
	$: over = s?.phase === 'setComplete';
	$: counted = (s?.games ?? []).filter((g) => !g.warmup);
	$: first = counted.findIndex((g) => !g.byName);
	$: unclear = running && !!s && !winnersKnown(s) && !(over && s.setWinner);
	$: winner = running && s && over ? entrantOf(link!.set, setWinnerOf(s), !!s.sidesSwapped) : null;
	$: score = !s ? [0, 0] : setWinnerOf(s) === 1 ? [s.score.p1, s.score.p2] : [s.score.p2, s.score.p1];
	$: gaveUp = !!s?.setWinner && score[0] < Math.ceil((s.bestOf ?? 3) / 2);
	/** The set has the names by port: 1 = the lower one. */
	const wonFirst = (player: 1 | 2) => {
		$electronEmitter.emit('StrikePeople', !!s?.sidesSwapped !== (player !== counted[first].winner));
		// "Send result" comes up at the same place: a second click must not press it.
		answered = true;
		setTimeout(() => (answered = false), 800);
	};
	let answered = false;

	let other = false;
	let address = '';
	/** Chosen just now: shown until start.gg has answered. */
	let asked = '';
	const news = (state: typeof $startgg) => {
		if (asked && (state?.tournament === asked || state?.problem)) asked = '';
	};
	$: news($startgg);
	// A select only follows `value` when that changes. Its entries can come later, and a tournament can be refused.
	let list: HTMLSelectElement | undefined;
	let from: HTMLSelectElement | undefined;
	afterUpdate(() => {
		if (list) list.value = other ? '?' : asked || ($startgg?.tournament ?? '');
		if (from) from.value = $startgg?.follow ?? '';
	});
	$: typing = other || (!!$startgg?.user && !$startgg.tournaments.length && !$startgg.tournament);
	const choose = (slug: string) => {
		other = slug === '?';
		if (other) return;
		asked = slug;
		$electronEmitter.emit('StartggTournament', slug);
	};
	const open = () => {
		if (!address.trim()) return;
		$electronEmitter.emit('StartggTournament', address);
		other = false;
		address = '';
	};

	/** This one was clicked, and start.gg doesn't say how long it is. */
	let askLength = '';
	let waiting: [string, 3 | 5 | undefined] | null = null;
	let sure = false;
	const start = (set: StartggSet, bestOf?: 3 | 5) => {
		waiting = [set.id, bestOf];
		if (inSet) sure = true;
		else go();
	};
	const go = () => waiting && $electronEmitter.emit('StartggStart', ...waiting);
</script>

{#if $startgg?.user || $startgg?.problem || link}
	<h2 class="heading">start.gg</h2>
	<div class="frame">
		{#if $startgg?.problem}
			<div class="row wrap">
				<span class="dot dot-danger" />
				<span class="grow">{$startgg.problem}</span>
				{#if !$startgg.user && $isElectron}<button class="btn btn-main" on:click={connect}>Connect</button>{/if}
			</div>
		{/if}

		{#if link && running}
			<div class="row wrap">
				<span class="grow">
					<b>{versus(link.set)}</b>
					<span class="note">{about({ ...link.set, bestOf: null })}</span>
				</span>
				{#if unclear && s}
					<span>Who won game {first + 1}?</span>
					<button class="btn" on:click={() => wonFirst(1)}>{s.p1Name}</button>
					<button class="btn" on:click={() => wonFirst(2)}>{s.p2Name}</button>
				{:else if winner}
					<span>{winner.name} wins{score[0] > score[1] ? ` ${score[0]}–${score[1]}` : ''}</span>
					{#if link.sending}
						<span class="note">Sending…</span>
					{:else}
						{#if gaveUp}<button class="btn" disabled={answered} on:click={() => $electronEmitter.emit('StartggSend', true)}>Send as DQ</button>{/if}
						<button class="btn btn-main" disabled={answered} on:click={() => $electronEmitter.emit('StartggSend')}>Send result</button>
					{/if}
				{:else}
					<span class="note">{games(link.sent)}</span>
				{/if}
			</div>
		{:else if $startgg?.user}
			{#if link}
				<div class="row">
					<span class="dot dot-ok" />
					<span class="grow"><b>{versus(link.set)}</b><span class="note">start.gg has the result: {nameOf(link.set, link.set.winnerId)} won</span></span>
				</div>
			{/if}
			<div class="row wrap">
				<select class="field grow" aria-label="Tournament" bind:this={list} on:change={(e) => choose(e.currentTarget.value)}>
					{#if !$startgg.tournament}
						<option value="" disabled>Choose a tournament</option>
					{:else if !$startgg.tournaments.some((t) => t.slug === $startgg?.tournament)}
						<option value={$startgg.tournament}>{$startgg.tournament}</option>
					{/if}
					{#each $startgg.tournaments as { slug, name } (slug)}<option value={slug}>{name}</option>{/each}
					<option value="?">Another one…</option>
				</select>
				{#if $startgg.places.length}
					<select class="field" aria-label="Station or stream" bind:this={from} on:change={(e) => $electronEmitter.emit('StartggFollow', e.currentTarget.value)}>
						<option value="">All sets</option>
						{#each $startgg.places as { value, label } (value)}<option {value}>{label}</option>{/each}
					</select>
				{/if}
			</div>
			{#if typing}
				<form class="row" on:submit|preventDefault={open}>
					<input class="field grow" aria-label="The tournament's address" placeholder="start.gg/tournament/genesis" bind:value={address} />
					<button class="btn" disabled={!address.trim()}>Open</button>
				</form>
			{/if}
			{#if $startgg.tournament && !typing}
				<div class="sets">
					{#each $startgg.sets ?? [] as set, i (set.id)}
						<div class="row wrap">
							<span class="grow">
								<b>{versus(set)}</b>
								<span class="note">{about(set)}</span>
							</span>
							{#if where(set)}<span class="note">{where(set)}</span>{/if}
							{#if $startgg.playing?.id === set.id}
								<span class="tag tag-ok">{$startgg.playing.sure ? 'Playing now' : 'Playing now?'}</span>
							{:else if STATE[set.state]}
								<span class="tag {set.state === SET_CALLED ? 'tag-warning' : 'tag-ok'}">{STATE[set.state]}</span>
							{/if}
							{#if askLength === set.id}
								<span class="note">start.gg doesn't say</span>
								<button class="btn" on:click={() => start(set, 3)}>Best of 3</button>
								<button class="btn" on:click={() => start(set, 5)}>Best of 5</button>
							{:else}
								<button class="btn" class:btn-main={i === 0 && !inSet} on:click={() => (set.bestOf === 3 || set.bestOf === 5 ? start(set) : (askLength = set.id))}>Start</button>
							{/if}
						</div>
					{:else}
						<p class="row note">{!$startgg.sets ? 'Asking start.gg…' : `No set is ready${place ? ` at ${place}` : ''} yet`}</p>
					{/each}
					{#if $startgg.more}<p class="row note">Only the next {$startgg.sets?.length} are shown.</p>{/if}
				</div>
			{/if}
		{/if}
	</div>
{/if}

<ConfirmModal bind:open={sure} on:confirm={go}>End the set that is running, and start this one?</ConfirmModal>

<style>
	.sets { max-height: 20rem; overflow-y: auto; border-top: 1px solid var(--line-color); }
	select.grow { max-width: 24rem; }
</style>
