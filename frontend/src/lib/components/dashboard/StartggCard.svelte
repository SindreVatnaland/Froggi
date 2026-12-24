<script lang="ts">
	import { afterUpdate, onMount } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import StartggResultModal from './Modals/StartggResultModal.svelte';
	import type { StartggResult, StartggSet } from '$lib/models/types/startgg';
	import { NOT_STARTED, SET_CALLED, SET_STARTED, entrantOf, resultOf, resultWords } from '$lib/utils/startgg';
	import { isDiscord } from '$lib/utils/secrets';
	import { winnersKnown } from '$lib/utils/strikeSides';
	import { setWinnerOf } from '$lib/utils/strikeStageStatus';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { electronEmitter, isAuthorized, isElectron, remoteAccess, secretAsk, secrets, startgg, strikeState } from '$lib/utils/store.svelte';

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

	// "Correct…" and "DQ…"
	let changing: StartggSet | null = null;
	let ours: StartggResult | null = null;
	const change = (set: StartggSet) => {
		// Froggi's own match: what its games say by now, also when the host changed one after the result was sent.
		const mine = s && over && set.id === link?.set.id && winnersKnown(s) && !gaveUp;
		ours = mine ? { winnerId: entrantOf(set, setWinnerOf(s), !!s.sidesSwapped).id, score: [score[0], score[1]] } : null;
		changing = set;
	};

	// Each match's link on Discord: the address of the channel's webhook is a secret.
	$: discord = $startgg?.discord;
	$: hasAddress = !!$secrets?.some((secret) => secret.name === discord?.secret && secret.added && isDiscord(secret.own));
	$: missing = discord?.on && !hasAddress ? "The channel's address is missing" : !($remoteAccess.tailscale || $remoteAccess.ngrok) ? 'Needs Tailscale or ngrok' : '';

	// The one thing here that stands still until the host does something, the most urgent first.
	const waits = waitingRow();
	$: next = (askLength && $startgg?.sets?.find((set) => set.id === askLength)?.id) || (!inSet && !typing && $startgg?.tournament && $startgg.sets?.[0]?.id) || '';
	$: notStarted = !!$startgg?.problem?.startsWith(NOT_STARTED);
	$: todo = $startgg?.problem && !$startgg.user && $isElectron ? 'connect'
		: notStarted ? 'bracket'
		: $startgg?.correcting?.stuck ? 'stuck'
		: unclear ? 'who'
		: running && winner ? (link?.sending ? '' : 'send')
		: !$startgg?.user ? ''
		: !running && next ? 'next'
		: discord?.on && !hasAddress && $isElectron ? 'address' : '';
	$: waits.set(!todo ? 0 : todo === 'next' || todo === 'address' ? 1 : 2);
	$: yellow = $waits ? todo : '';

	const askAddress = () =>
		secretAsk.set({
			name: 'discord_matches', // its own: another one may belong to a flow
			sites: [],
			title: 'The Discord channel for the links',
			where: "In Discord: the channel's settings, Integrations, Webhooks, New Webhook, Copy Webhook URL.",
			fits: (secret) => isDiscord(secret.own),
			pick: (name) => $electronEmitter.emit('StartggDiscord', true, name),
		});
	const postLinks = (box: HTMLInputElement) => {
		if (!box.checked || hasAddress) return $electronEmitter.emit('StartggDiscord', box.checked);
		box.checked = false; // on when the address is there
		askAddress();
	};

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
			<div class="row wrap" class:row-waits={yellow === 'connect' || yellow === 'bracket'}>
				{#if yellow !== 'connect' && yellow !== 'bracket'}<span class="dot dot-danger" />{/if}
				<span class="grow">{$startgg.problem}</span>
				{#if notStarted}<a class="btn btn-main" href="https://www.start.gg/admin/tournament/{$startgg.tournament}/brackets" target="_blank" rel="noreferrer">Open start.gg</a>{/if}
				{#if !$startgg.user && $isElectron}<button class="btn btn-main" on:click={connect}>Connect</button>{/if}
			</div>
		{/if}

		{#if $startgg?.correcting}
			{@const { words, open, stuck } = $startgg.correcting}
			<div class="row wrap" class:row-waits={yellow === 'stuck'}>
				{#if yellow !== 'stuck'}<span class="dot dot-{stuck ? 'danger' : 'warning'}" />{/if}
				<span class="grow">
					<b>{words}</b>
					<span class="note">{stuck ? 'Not on start.gg yet. The match is open there.' : open ? 'Sending… The match is open on start.gg until then.' : 'Sending…'}</span>
				</span>
				{#if stuck}
					<button class="btn" on:click={() => $electronEmitter.emit('StartggCorrectAgain', false)}>Leave it open</button>
					<button class="btn btn-main" on:click={() => $electronEmitter.emit('StartggCorrectAgain', true)}>Try again</button>
				{:else if notStarted && !open}
					<button class="btn" on:click={() => $electronEmitter.emit('StartggCorrectAgain', false)}>Don't send</button>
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
					<span>Who won game {first + 1}?</span>
					<button class="btn" class:btn-main={yellow === 'who'} on:click={() => wonFirst(1)}>{s.p1Name}</button>
					<button class="btn" class:btn-main={yellow === 'who'} on:click={() => wonFirst(2)}>{s.p2Name}</button>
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
					{#if $startgg?.user}<button class="btn-quiet" on:click={() => change(link.set)}>DQ…</button>{/if}
				{/if}
			</div>
		{:else if $startgg?.user}
			{#if link?.set.winnerId && link.set.id !== $startgg.correcting?.id}
				<div class="row">
					<span class="dot dot-ok" />
					<span class="grow"><b>{versus(link.set)}</b><span class="note">start.gg has the result: {resultWords(link.set, resultOf(link.set))}</span></span>
					<button class="btn-quiet" on:click={() => link && change(link.set)}>Correct…</button>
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
					{#each $startgg.sets ?? [] as set (set.id)}
						{@const isNext = yellow === 'next' && set.id === next}
						<div class="row wrap" class:row-waits={isNext}>
							<span class="grow">
								<b>{versus(set)}</b>
								<span class="note">{about(set)}</span>
							</span>
							{#if where(set)}<span class="note">{where(set)}</span>{/if}
							{#if $startgg.playing?.id === set.id}
								<span class="tag tag-ok">{$startgg.playing.sure ? 'Playing now' : 'Playing now?'}</span>
							{:else if STATE[set.state]}
								<span class="tag {set.state !== SET_CALLED ? 'tag-ok' : isNext ? '' : 'tag-warning'}">{STATE[set.state]}</span>
							{/if}
							{#if askLength === set.id}
								<span class="note">start.gg doesn't say</span>
								<button class="btn" class:btn-main={isNext} on:click={() => start(set, 3)}>Best of 3</button>
								<button class="btn" class:btn-main={isNext} on:click={() => start(set, 5)}>Best of 5</button>
							{:else}
								<span class="both">
									<button class="btn-quiet" on:click={() => change(set)}>DQ…</button>
									<button class="btn" class:btn-main={isNext} on:click={() => (set.bestOf === 3 || set.bestOf === 5 ? start(set) : (askLength = set.id))}>Start</button>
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
			<details class="finished" on:toggle={(e) => e.currentTarget.open && $electronEmitter.emit('StartggFinished')}>
				<summary class="fold"><ChevronRight size={14} />Finished matches</summary>
				<div class="sets">
					{#each $startgg.finished ?? [] as set (set.id)}
						<div class="row wrap">
							<span class="grow">
								<b>{resultWords(set, resultOf(set))}</b>
								<span class="note">{[set.event, set.round, where(set)].filter(Boolean).join(', ')}</span>
							</span>
							<button class="btn-quiet" on:click={() => change(set)}>Correct…</button>
						</div>
					{:else}
						<p class="row note">{$startgg.finished ? 'None yet' : $startgg.problem ? 'start.gg did not answer' : 'Asking start.gg…'}</p>
					{/each}
				</div>
			</details>
			<div class="row" class:row-waits={yellow === 'address'}>
				<span class="grow">
					<label for="discord-links">Post each match's link on Discord</label>
					<span class="note">{missing || 'The link opens your Froggi. Use a channel you trust.'}</span>
				</span>
				{#if discord?.on || hasAddress}<button class={yellow === 'address' ? 'btn btn-main' : 'btn-quiet'} on:click={askAddress}>{hasAddress ? 'Change…' : 'Add…'}</button>{/if}
				<input id="discord-links" type="checkbox" class="switch" checked={discord?.on} on:change={(e) => postLinks(e.currentTarget)} />
			</div>
		{/if}
	</div>
{/if}

<StartggResultModal bind:set={changing} {ours} />

<ConfirmModal bind:open={sure} on:confirm={go}>End the set that is running, and start this one?</ConfirmModal>

<style>
	.sets { max-height: 20rem; overflow-y: auto; border-top: 1px solid var(--line-color); }
	label { display: block; }
	.both { display: flex; align-items: center; gap: 0.75rem; }
	.finished { border-top: 1px solid var(--line-color); border-bottom: 1px solid var(--line-color); font-size: 0.875rem; }
	.finished summary { width: 100%; padding: 0.6875rem 0.875rem; }
	select.grow { max-width: 24rem; }
</style>
