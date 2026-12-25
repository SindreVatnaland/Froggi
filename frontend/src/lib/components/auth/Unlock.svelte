<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import { accessChecking, unlocks } from '$lib/utils/store.svelte';
	import { unlock } from './access';

	// The host password, typed on another device. After that it may control Froggi.
	let { onok }: { onok?: () => void } = $props();
	let key = $state('');
	let reply = $state<'idle' | 'checking' | 'wrong' | 'noAnswer'>('idle');

	/** Also when this device asks by itself, with the password it knows. */
	let checking = $derived(reply === 'checking' || ($accessChecking && !key));

	async function submit() {
		if (!key.trim() || reply === 'checking') return;
		reply = 'checking';
		const result = await unlock(key);
		reply = result === 'ok' ? 'idle' : result;
		if (result !== 'ok') return;
		onok?.();
		unlocks.update((n) => n + 1);
	}
</script>

<form onsubmit={prevent(submit)}>
	<div class="line">
		<input
			class="field"
			type="password"
			data-secret
			autocomplete="current-password"
			aria-label="Host password"
			placeholder="Host password"
			bind:value={key}
			oninput={() => reply !== 'checking' && (reply = 'idle')}
		/>
		<button class="btn btn-main" disabled={!key.trim() || checking}>{checking ? 'Checking…' : 'Unlock'}</button>
	</div>
	{#if reply === 'wrong'}
		<p class="answer" role="alert"><span class="dot dot-danger"></span> Wrong password</p>
	{:else if reply === 'noAnswer'}
		<p class="answer" role="alert"><span class="dot dot-danger"></span> No answer. Is Froggi running?</p>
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
