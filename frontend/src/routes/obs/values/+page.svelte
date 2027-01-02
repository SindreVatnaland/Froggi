<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { MY_STATS_FROM, READY_MADE, readyMade } from '$lib/utils/flowLabels';
	import { prevent } from '$lib/utils/prevent';
	import { looksSecret, PEAK_KEY, sharedKey, sharedName, typedValue } from '$lib/utils/sharedValues';
	import { electronEmitter, historyStatus, isElectron, sharedValues } from '$lib/utils/store.svelte';
	import { ChevronRight } from 'lucide-svelte';
	import { onMount } from 'svelte';

	// Stream → Automation → Values: what every flow and every overlay can use. A value is changed right in its row.
	let me = $derived($sharedValues.me);
	/** Why some of your numbers are missing or too low. */
	let missing = $derived.by(() => {
		const { me: code, importOnGameEnd, pending } = $historyStatus ?? { me: '', importOnGameEnd: true, pending: 0 };
		if (code === null) return 'Sign in to Slippi, so Froggi knows which player you are';
		if (!importOnGameEnd) return 'New games aren\'t added to your game history';
		return pending ? `${pending.toLocaleString()} replays aren't counted yet` : '';
	});
	onMount(() => $electronEmitter.emit('HistoryStatusRequest'));
	let name = $state(''), text = $state('');
	/** What was typed last, new or in a row. */
	let typed = $state('');
	let deleting = $state('');

	const save = (key: string, value: string) => $electronEmitter.emit('SharedValueSet', key, typedValue(value));
	const add = () => {
		// The name of one that is there, without a value: that one stays as it is.
		const key = sharedKey(name), isThere = Object.keys($sharedValues.own).some((own) => `shared.${own}`.toLowerCase() === key.toLowerCase());
		if (text.trim() || !isThere) save(key, text);
		name = text = '';
	};
	const remove = (key: string) => {
		$electronEmitter.emit('SharedValueDelete', key);
		deleting = '';
	};
	/** Never under a rating of now that has a rank. Emptied, it is what Froggi knows. A comma is a point. */
	const correct = (field: HTMLInputElement) => {
		const typed = typedValue(field.value.replace(',', '.'));
		const isRating = typed === null || (typeof typed === 'number' && typed > 0 && typed < 10_000);
		const rating = typed && isRating ? Math.max(Number(typed), (me.rank && me.rating) || 0) : null;
		field.value = String(rating ?? me.peakRating ?? '');
		if (isRating) $electronEmitter.emit('SharedValueSet', PEAK_KEY, rating);
	};
</script>

<Page>
	<h2 class="heading">My values</h2>
	<div class="frame">
		{#each Object.entries($sharedValues.own).map(([own, value]) => ({ key: `shared.${own}`, value })) as { key, value } (key)}
			<div class="row">
				<b class="grow">{sharedName(key)}</b>
				{#if deleting === key}
					<button class="btn" onclick={() => (deleting = '')}>Cancel</button>
					<button class="btn btn-main" onclick={() => remove(key)}>Delete</button>
				{:else}
					<input class="field" aria-label={sharedName(key)} placeholder="Empty" maxlength="1000" value={value ?? ''} oninput={(e) => (typed = e.currentTarget.value)} onchange={(e) => save(key, e.currentTarget.value)} />
					<button class="btn-quiet" onclick={() => (deleting = key)}>Delete</button>
				{/if}
			</div>
		{/each}
		<form class="row" onsubmit={prevent(add)}>
			<input class="field new" aria-label="Name" placeholder="Name, e.g. Goal" maxlength="60" bind:value={name} />
			<input class="field new" aria-label="Value" placeholder="Value, e.g. 1800" maxlength="1000" bind:value={text} oninput={() => (typed = text)} />
			<button class="btn" disabled={sharedKey(name) === 'shared.'}>Add</button>
		</form>
	</div>
	{#if looksSecret(name, typed)}
		<p class="note mt-2">Everybody with your link sees values. Passwords belong under {#if $isElectron}<a class="underline" href="/obs/secrets">Secrets</a>{:else}Secrets{/if}.</p>
	{/if}

	<h2 class="heading">{READY_MADE}</h2>
	<p class="note from-where">{MY_STATS_FROM}</p>
	<div class="frame">
		{#each readyMade(me).rows as row (row.key)}
			<div class="row">
				{#if row.key === PEAK_KEY}
					<span class="grow"><b>{row.name}</b><span class="note">Higher before Froggi? Type it here</span></span>
					<input class="field peak" inputmode="decimal" aria-label={row.name} placeholder={row.empty} value={row.value ?? ''} onchange={(e) => correct(e.currentTarget)} />
				{:else}
					<b class="grow">{row.name}</b>
					<span class:note={row.value === null}>{row.value === null ? row.empty : `${row.value}${row.key === 'state.me.winRateToday' ? '%' : ''}`}</span>
				{/if}
			</div>
		{/each}
		{#if missing && $isElectron}
			<a class="row" href="/settings#game-history"><span class="grow note">{missing}</span><ChevronRight size={18} /></a>
		{/if}
	</div>
</Page>

<style>
	.row .field { flex: 0 1 11rem; }
	.row .field.new { flex: 1; }
	.row .field.peak { flex-basis: 11rem; }
	.from-where { margin: -0.25rem 0 0.5rem; }
	b { overflow-wrap: anywhere; }
</style>
