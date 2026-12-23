<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { accessWait, unlocks } from '$lib/utils/store.svelte';
	import { unlock } from './access';

	// The host password, typed on another device. After that it may control Froggi.
	const dispatch = createEventDispatcher<{ ok: void }>();
	let key = '';
	let state: 'idle' | 'checking' | 'wrong' | 'wait' | 'noAnswer' = 'idle';

	async function submit() {
		if (!key.trim() || state === 'checking') return;
		state = 'checking';
		const result = await unlock(key);
		state = result === 'ok' ? 'idle' : result;
		if (result !== 'ok') return;
		dispatch('ok');
		unlocks.update((n) => n + 1);
	}
</script>

<form on:submit|preventDefault={submit}>
	<div class="line">
		<input
			class="field"
			type="password"
			data-secret
			autocomplete="current-password"
			aria-label="Host password"
			placeholder="Host password"
			bind:value={key}
			on:input={() => state !== 'checking' && (state = 'idle')}
		/>
		<button class="btn btn-main" disabled={!key.trim() || state === 'checking'}>{state === 'checking' ? 'Checking…' : 'Unlock'}</button>
	</div>
	{#if state === 'wrong'}
		<p class="answer" role="alert"><span class="dot dot-danger" /> Wrong password</p>
	{:else if state === 'wait'}
		<p class="answer" role="alert"><span class="dot dot-danger" /> Too many wrong passwords. Try again in {$accessWait < 90 ? `${$accessWait} seconds` : `${Math.ceil($accessWait / 60)} minutes`}</p>
	{:else if state === 'noAnswer'}
		<p class="answer" role="alert"><span class="dot dot-danger" /> No answer. Is Froggi running?</p>
	{:else}
		<p class="note">It is in Froggi's settings on the computer</p>
	{/if}
</form>

<style>
	form { display: flex; flex-direction: column; gap: 0.5rem; width: 100%; }
	.line { display: flex; gap: 0.5rem; }
	.field { flex: 1; min-width: 0; }
	.answer { display: flex; align-items: baseline; gap: 0.5rem; }
</style>
