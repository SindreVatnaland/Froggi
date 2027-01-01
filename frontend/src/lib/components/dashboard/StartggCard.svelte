<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import { onMount } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import StartggResultModal from './Modals/StartggResultModal.svelte';
	import type { StartggResult, StartggSet } from '$lib/models/types/startgg';
	import { NOT_STARTED, SET_CALLED, SET_STARTED, entrantOf, resultOf, resultWords } from '$lib/utils/startgg';
	import { askWho, winnersKnown } from '$lib/utils/strikeSides';
	import { isPlayed, setWinnerOf } from '$lib/utils/strikeStageStatus';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { electronEmitter, isAuthorized, isElectron, startgg, strikeState } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		/** Opens the dialog for the token (Froggi's window only). */
		connect: () => void;
	}

	let { connect }: Props = $props();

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
	watch(() => !!$startgg?.user, (connected) => {
		if (connected) look();
	});

	const versus = (set: StartggSet) => set.entrants.map((e) => e.name).join(' vs ');
	const about = (set: StartggSet) => [set.event, set.round, set.bestOf ? `best of ${set.bestOf}` : ''].filter(Boolean).join(', ');
	/** Where it is played, when the list has them from everywhere. */
	const where = (set: StartggSet) => ($startgg?.follow ? '' : set.stream ? `Stream ${set.stream}` : set.station ? `Station ${set.station}` : '');
	const STATE: Record<number, string> = { [SET_STARTED]: 'Started', [SET_CALLED]: 'Called' };
	const games = (n: number) => (n === 1 ? '1 game sent' : `${n} games sent`);

	/** The set has the names by port: 1 = the lower one. */
	const wonFirst = (player: 1 | 2) => {
		$electronEmitter.emit('StrikePeople', !!s?.sidesSwapped !== (player !== counted[first].winner));
		// "Send result" comes up at the same place: a second click must not press it.
		answered = true;
		setTimeout(() => (answered = false), 800);
	};
	let answered = $state(false);

	// "Correct result" and "DQ a player"
	let changing: StartggSet | null = $state(null);
	let ours: StartggResult | null = $state(null);
	const change = (set: StartggSet) => {
		// Froggi's own match: what its games say by now, also when the host changed one after the result was sent.
		const mine = s && over && set.id === link?.set.id && winnersKnown(s) && !gaveUp;
		ours = mine ? { winnerId: entrantOf(set, setWinnerOf(s), !!s.sidesSwapped).id, score: [score[0], score[1]] } : null;
		changing = set;
	};

	// The one thing here that stands still until the host does something, the most urgent first.
	const waits = waitingRow();

	let other = $state(false);
	let address = $state('');
	/** Chosen just now: shown until start.gg has answered. */
	let asked = '';
	const news = (now: typeof $startgg) => {
		if (asked && (now?.tournament === asked || now?.problem)) asked = '';
	};
	// A select only follows `value` when that changes. Its entries can come later, and a tournament can be refused.
	let list: HTMLSelectElement | undefined = $state();
	let from: HTMLSelectElement | undefined = $state();
	$effect(() => {
		if (list) list.value = other ? '?' : asked || ($startgg?.tournament ?? '');
		if (from) from.value = $startgg?.follow ?? '';
	});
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
	let askLength = $state('');
	let waiting: [string, 3 | 5 | undefined] | null = null;
	let sure = $state(false);
	const start = (set: StartggSet, bestOf?: 3 | 5) => {
		waiting = [set.id, bestOf];
		if (inSet) sure = true;
		else go();
	};
	const go = () => waiting && $electronEmitter.emit('StartggStart', ...waiting);
	let link = $derived($startgg?.link);
	let running = $derived(!!link && !link.done);
	let s = $derived($strikeState);
	let inSet = $derived(isPlayed(s));
	let place = $derived($startgg?.places.find((p) => p.value === $startgg?.follow)?.label);
	// Who won: the games tell, or the host did. Without either the first game nobody named a winner for has to be cleared up.
	let over = $derived(s?.phase === 'setComplete');
	let counted = $derived((s?.games ?? []).filter((g) => !g.warmup));
	let first = $derived(counted.findIndex((g) => !g.byName));
	let unclear = $derived(running && !!s && !winnersKnown(s) && !(over && s.setWinner));
	let winner = $derived(running && s && over ? entrantOf(link!.set, setWinnerOf(s), !!s.sidesSwapped) : null);
	let score = $derived(!s ? [0, 0] : setWinnerOf(s) === 1 ? [s.score.p1, s.score.p2] : [s.score.p2, s.score.p1]);
	let gaveUp = $derived(!!s?.setWinner && score[0] < Math.ceil((s.bestOf ?? 3) / 2));
	/** The host took the result back here, or named the other one: the bracket still has the old winner. */
	let differs = $derived(!!link?.done && !!s && over && (winnersKnown(s) || !!s.setWinner) && entrantOf(link.set, setWinnerOf(s), !!s.sidesSwapped).id !== link.set.winnerId);
	/** Who broadcasts is known by the codes, and both of them can. */
	let players = $derived(link ? link.set.entrants.map((e) => e.name).join(' or ') : '');
	let typing = $derived(other || (!!$startgg?.user && !$startgg.tournaments.length && !$startgg.tournament));
	let next = $derived((askLength && $startgg?.sets?.find((set) => set.id === askLength)?.id) || (!inSet && !typing && $startgg?.tournament && $startgg.sets?.[0]?.id) || '');
	let notStarted = $derived(!!$startgg?.problem?.startsWith(NOT_STARTED));
	let todo = $derived($startgg?.problem && !$startgg.user && $isElectron ? 'connect'
		: notStarted ? 'bracket'
		: $startgg?.correcting?.stuck ? 'stuck'
		: unclear ? 'who'
		: running && winner ? (link?.sending ? '' : 'send')
		: !$startgg?.user ? ''
		: differs ? 'differs'
		: !running && next ? 'next' : '');
	watch(() => (!todo ? 0 : todo === 'next' ? 1 : 2), waits.set);
	let yellow = $derived($waits ? todo : '');
	watch(() => $startgg, news);
</script>

{#if $startgg?.user || $startgg?.problem || link}
	<h2 class="heading">start.gg</h2>
	<div class="frame">
		{#if $startgg?.problem}
			<div class="row wrap" class:row-waits={yellow === 'connect' || yellow === 'bracket'}>
				{#if yellow !== 'connect' && yellow !== 'bracket'}<span class="dot dot-danger"></span>{/if}
				<span class="grow">{$startgg.problem}</span>
				{#if notStarted}<a class="btn btn-main" href="https://www.start.gg/admin/tournament/{$startgg.tournament}/brackets{$startgg.bracket ? `/${$startgg.bracket}` : ''}" target="_blank" rel="noreferrer">Open start.gg</a>{/if}
				{#if !$startgg.user && $isElectron}<button class="btn btn-main" onclick={connect}>Connect</button>{/if}
			</div>
		{/if}

		{#if $startgg?.correcting}
			{@const { words, open, stuck } = $startgg.correcting}
			<div class="row wrap" class:row-waits={yellow === 'stuck'}>
				{#if yellow !== 'stuck'}<span class="dot dot-{stuck ? 'danger' : 'warning'}"></span>{/if}
				<span class="grow">
					<b>{words}</b>
					<span class="note">{stuck ? 'Not on start.gg yet. The match is open there.' : open ? 'Sending… The match is open on start.gg until then.' : 'Sending…'}</span>
				</span>
				{#if stuck}
					<button class="btn" onclick={() => $electronEmitter.emit('StartggCorrectAgain', false)}>Leave it open</button>
					<button class="btn btn-main" onclick={() => $electronEmitter.emit('StartggCorrectAgain', true)}>Try again</button>
				{:else if notStarted && !open}
					<button class="btn" onclick={() => $electronEmitter.emit('StartggCorrectAgain', false)}>Don't send</button>
				{/if}
			</div>
		{/if}

		{#if link && running}
			<div class="row wrap" class:row-waits={yellow === 'who' || yellow === 'send'}>
				<span class="grow">
					<b>{versus(link.set)}</b>
					<span class="note">{about({ ...link.set, bestOf: null })}</span>
				</span>
				{#if unclear && s}
					<span class="both">
						<span>{askWho(counted[first], first + 1)}</span>
						<span class="both">
							<button class="btn" class:btn-main={yellow === 'who'} onclick={() => wonFirst(1)}>{s.p1Name}</button>
							<button class="btn" class:btn-main={yellow === 'who'} onclick={() => wonFirst(2)}>{s.p2Name}</button>
						</span>
					</span>
				{:else if winner}
					<span>{winner.name} wins{score[0] > score[1] ? ` ${score[0]}–${score[1]}` : ''}</span>
					{#if link.sending}
						<span class="note">Sending…</span>
					{:else}
						{#if gaveUp}<button class="btn" disabled={answered} onclick={() => $electronEmitter.emit('StartggSend', true)}>Send as DQ</button>{/if}
						<button class="btn btn-main" disabled={answered} onclick={() => $electronEmitter.emit('StartggSend')}>Send result</button>
					{/if}
				{:else}
					<span class="both">
						<span class="note">{games(link.sent)}</span>
						{#if $startgg?.user}<button class="btn-quiet" disabled={answered} onclick={() => change(link.set)}>DQ a player</button>{/if}
					</span>
				{/if}
			</div>
			{#if $startgg?.spectate}
				<div class="row">
					{#if $startgg.spectate === 'open'}
						<span class="dot dot-ok"></span><span class="grow">The broadcast is open</span>
					{:else if $startgg.spectate === 'closed'}
						<span class="dot"></span><span class="grow">The broadcast is closed</span>
						<button class="btn" onclick={() => $electronEmitter.emit('StartggWatch')}>Open again</button>
					{:else}
						<span class="dot dot-warning"></span><span class="grow">Waiting for a broadcast from {players}</span>
					{/if}
				</div>
			{/if}
		{:else if $startgg?.user}
			{#if link?.set.winnerId && link.set.id !== $startgg.correcting?.id}
				<div class="row" class:row-waits={yellow === 'differs'}>
					<span class="dot {differs ? 'dot-warning' : 'dot-ok'}"></span>
					<span class="grow"><b>{versus(link.set)}</b><span class="note">start.gg has {differs ? 'another winner' : 'the result'}: {resultWords(link.set, resultOf(link.set))}</span></span>
					<button class={differs ? 'btn' : 'btn-quiet'} class:btn-main={yellow === 'differs'} onclick={() => link && change(link.set)}>Correct result</button>
				</div>
			{/if}
			<div class="row wrap">
				<select class="field grow" aria-label="Tournament" bind:this={list} onchange={(e) => choose(e.currentTarget.value)}>
					{#if !$startgg.tournament}
						<option value="" disabled>Choose a tournament</option>
					{:else if !$startgg.tournaments.some((t) => t.slug === $startgg?.tournament)}
						<option value={$startgg.tournament}>{$startgg.tournament}</option>
					{/if}
					{#each $startgg.tournaments as { slug, name } (slug)}<option value={slug}>{name}</option>{/each}
					<option value="?">Another tournament</option>
				</select>
				{#if $startgg.places.length}
					<select class="field" aria-label="Station or stream" bind:this={from} onchange={(e) => $electronEmitter.emit('StartggFollow', e.currentTarget.value)}>
						<option value="">All sets</option>
						{#each $startgg.places as { value, label } (value)}<option {value}>{label}</option>{/each}
					</select>
				{/if}
			</div>
			{#if typing}
				<form class="row" onsubmit={prevent(open)}>
					<input class="field grow" aria-label="The tournament's address" placeholder="start.gg/tournament/genesis" bind:value={address} />
					<button class="btn" disabled={!address.trim()}>Open</button>
				</form>
			{/if}
			{#if $startgg.tournament && !typing}
				<div class="sets">
					{#each $startgg.sets ?? [] as set (set.id)}
						{@const isNext = yellow === 'next' && set.id === next}
						<div class="row wrap" class:row-waits={isNext}>
							<span class="grow">
								<b>{versus(set)}</b>
								<span class="note">{about(set)}</span>
							</span>
							{#if where(set)}<span class="note">{where(set)}</span>{/if}
							{#if $startgg.broadcasts.includes(set.id)}<span class="tag tag-ok">Broadcasting</span>{/if}
							{#if $startgg.playing?.id === set.id}
								<span class="tag tag-ok">{$startgg.playing.sure ? 'Playing now' : 'Playing now?'}</span>
							{:else if STATE[set.state]}
								<span class="tag {set.state !== SET_CALLED ? 'tag-ok' : isNext ? '' : 'tag-warning'}">{STATE[set.state]}</span>
							{/if}
							{#if askLength === set.id}
								<span class="note">start.gg doesn't say</span>
								<button class="btn" class:btn-main={isNext} onclick={() => start(set, 3)}>Best of 3</button>
								<button class="btn" class:btn-main={isNext} onclick={() => start(set, 5)}>Best of 5</button>
							{:else}
								<span class="both">
									<button class="btn-quiet" onclick={() => change(set)}>DQ a player</button>
									<button class="btn" class:btn-main={isNext} onclick={() => (set.bestOf === 3 || set.bestOf === 5 ? start(set) : (askLength = set.id))}>Start</button>
								</span>
							{/if}
						</div>
					{:else}
						<p class="row note">{!$startgg.sets ? 'Asking start.gg…' : `No set is ready${place ? ` at ${place}` : ''} yet`}</p>
					{/each}
					{#if $startgg.more}<p class="row note">Only the next {$startgg.sets?.length} are shown.</p>{/if}
				</div>
			{/if}
		{/if}

		{#if $startgg?.user && $startgg.tournament}
			<details class="finished" ontoggle={(e) => e.currentTarget.open && $electronEmitter.emit('StartggFinished')}>
				<summary class="fold"><ChevronRight size={14} />Finished matches</summary>
				<div class="sets">
					{#each $startgg.finished ?? [] as set (set.id)}
						<div class="row wrap">
							<span class="grow">
								<b>{resultWords(set, resultOf(set))}</b>
								<span class="note">{[set.event, set.round, where(set)].filter(Boolean).join(', ')}</span>
							</span>
							<button class="btn-quiet" onclick={() => change(set)}>Correct result</button>
						</div>
					{:else}
						<p class="row note">{$startgg.finished ? 'None yet' : $startgg.problem ? 'start.gg did not answer' : 'Asking start.gg…'}</p>
					{/each}
				</div>
			</details>
		{/if}
	</div>
{/if}

<StartggResultModal bind:set={changing} {ours} />

<ConfirmModal bind:open={sure} onconfirm={go}>End the set that is running, and start this one?</ConfirmModal>

<style>
	.sets { max-height: 20rem; overflow-y: auto; border-top: 1px solid var(--line-color); }
	.both { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; min-width: 0; max-width: 100%; }
	.both .btn { max-width: 100%; height: auto; min-height: 2rem; white-space: normal; overflow-wrap: anywhere; } /* a team with sponsors, on a phone */
	.finished { border-top: 1px solid var(--line-color); font-size: 0.875rem; }
	.finished summary { width: 100%; padding: 0.6875rem 0.875rem; }
	select.grow { max-width: 24rem; }
</style>
