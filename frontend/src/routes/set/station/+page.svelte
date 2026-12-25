<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
	import { forgetPage } from '$lib/utils/lastPage';
	import { keepPlayer, ownPlayer, sideOf } from '$lib/utils/ownPlayer';
	import { electronEmitter, isConnected, strikeSeat, strikeState, urls } from '$lib/utils/store.svelte';
	import { isPlayed } from '$lib/utils/strikeStageStatus';
	import { watch } from '$lib/utils/watch.svelte';

	// The players' code: this setup's own, the same for everybody who plays here, or one set's (over Tailscale or ngrok). Each player
	// taps their name once and gets their link. From then on their phone knows them and sits down by itself, also when they play
	// the next match here.
	let key = $derived($page.url.searchParams.get('k') ?? '');
	let s = $derived($strikeState);
	let running = $derived(isPlayed(s));
	let oneSet = $derived($page.url.protocol === 'https:');
	let names = $derived(s ? [s.p1Name, s.p2Name] : []);

	let own = $state(ownPlayer());
	let mine = $derived(sideOf(own?.names ?? [], names));

	/** Asked for: the place this phone has already, or the one of a name. 'seated' = on the way there. */
	let asked = $state<'' | 'again' | 'name' | 'seated'>('');
	/** Froggi's answer to that. A late one to an earlier question isn't it: the phone said that the code is old. */
	let seat = $derived($strikeSeat?.asked === (asked === 'again' ? own?.token : key) ? $strikeSeat?.seat : undefined);
	const askAgain = () => {
		asked = 'again';
		strikeSeat.set(undefined);
		$electronEmitter.emit('StrikePlayerConnect', 1, own?.token); // the secret tells which side
	};
	const askFor = (player: 1 | 2) => {
		asked = 'name';
		strikeSeat.set(undefined);
		$electronEmitter.emit('StationSeat', player, key);
	};
	/** The set this code was looked at for: an old one says so before anybody searches for their name. */
	let checked = $state('');
	const check = () => {
		if (checked === names.join()) return;
		checked = names.join();
		strikeSeat.set(undefined);
		$electronEmitter.emit('StationSeat', 0, key);
	};
	const sit = (player: 1 | 2) => {
		own = { names: [names[player - 1]] };
		askFor(player);
	};
	/** Whatever is new: sit down when Froggi gave a place, else ask for the one of this phone's player, unless somebody has a phone there. */
	const follow = () => {
		if (!running || !$isConnected || !s) return (asked = checked = '');
		if (asked === 'again' && seat === null) {
			own = { names: own?.names ?? [] }; // that set is over
			asked = '';
		}
		if (!asked) return own?.token ? askAgain() : mine && !s.connectedPlayers?.includes(mine) ? askFor(mine) : check();
		if (asked === 'seated' || !seat) return;
		const { link, token } = seat;
		// The two changed sides while the question was on its way: that is the other one's place.
		if (asked === 'name' && mine && mine !== (s.sidesSwapped ? 3 - link : link)) return askFor(mine);
		asked = 'seated';
		keepPlayer({ names: own?.names ?? [], token });
		// "Back" leads to the names, once: a page that has them below it already is replaced.
		goto(`/set/p/${link}?t=${token}&k=${key}`, { replace: !!history.state?.below, state: { below: true } });
	};
	let old = $derived(seat === null && (asked === 'name' || (!asked && !!checked)));
	let over = $derived(oneSet && !!s && !running);

	watch(() => [s, $isConnected, $strikeSeat] as const, () => void follow());
	watch(() => old || over, (gone) => {
		if (gone) forgetPage();
	});
</script>

<div class="station">
	{#if old}
		<p class="title">This {oneSet ? 'link' : 'code'} is old</p>
		<p>{oneSet ? 'Each set has its own. ' : ''}Ask for the new one.</p>
	{:else if !$urls || $isConnected === false || asked}
		<p>Connecting to Froggi…</p>
	{:else if s && running}
		<p class="title">Who are you?</p>
		{#each names as name, i}
			{@const taken = (s.connectedPlayers ?? []).includes(i === 0 ? 1 : 2)}
			<button onclick={() => sit(i === 0 ? 1 : 2)}>{name}{#if taken}<span class="note">has a phone here</span>{/if}</button>
		{/each}
		{#if s.round}<p>{s.round}, best of {s.bestOf}</p>{/if}
	{:else if over}
		<p class="title">This set is over</p>
		<p>The next one has its own link.</p>
	{:else}
		<p class="title">Waiting for the next set</p>
		<p>Your name shows up here.</p>
	{/if}
</div>

<style>
	.station {
		position: fixed; inset: 0;
		display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem;
		padding: 1.5rem;
		background: var(--primary-color);
		text-align: center;
	}
	p { color: var(--muted-color); font-size: 0.875rem; }
	.title { margin-bottom: 0.5rem; color: var(--secondary-color); font-size: 1.375rem; font-weight: 700; }
	button {
		display: flex; flex-direction: column; align-items: center; justify-content: center;
		width: 100%; max-width: 22rem; min-height: 5rem; padding: 0.75rem;
		border: 1px solid var(--secondary-color); border-radius: 0.375rem;
		font-size: 1rem; font-weight: 600; overflow-wrap: anywhere;
	}
	button:active { background: var(--tint-color); }
</style>
