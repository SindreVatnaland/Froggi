<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { electronEmitter, isConnected, strikeSeat, strikeState, urls } from '$lib/utils/store.svelte';

	// This setup's own code: the same for everybody who plays here. Each player taps their name and gets their link.
	$: key = $page.url.searchParams.get('k') ?? '';
	$: s = $strikeState;
	$: running = !!s && s.phase !== 'lobby' && s.phase !== 'setComplete';
	$: names = s ? [s.p1Name, s.p2Name] : [];

	let asked = false;
	const sit = (player: 1 | 2) => {
		strikeSeat.set(undefined);
		asked = true;
		$electronEmitter.emit('StationSeat', player, key);
	};
	$: if (asked && $strikeSeat) goto(`/set/p/${$strikeSeat.link}?t=${$strikeSeat.token}&k=${key}`, { replaceState: true });
	$: old = asked && $strikeSeat === null;
</script>

<div class="station">
	{#if old}
		<p class="title">This code is old</p>
		<p>Ask for the new one.</p>
	{:else if !$urls || $isConnected === false}
		<p>Connecting to Froggi…</p>
	{:else if s && running}
		<p class="title">Who are you?</p>
		{#each names as name, i}
			{@const taken = (s.connectedPlayers ?? []).includes(i === 0 ? 1 : 2)}
			<button on:click={() => sit(i === 0 ? 1 : 2)}>{name}{#if taken}<span class="note">has a phone here</span>{/if}</button>
		{/each}
		{#if s.round}<p>{s.round}, best of {s.bestOf}</p>{/if}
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
