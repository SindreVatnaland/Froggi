<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { KeyRound } from 'lucide-svelte';
	import { secretAsk } from '$lib/utils/store.svelte';
	import { secretIn, secretKey } from '$lib/utils/secrets';

	// A token or password of a web request: a secret by its name, or typed (Froggi makes it a secret when it is saved).
	export let value = '';
	/** Where it will be sent, when that is known. */
	export let sites: (string | null)[] = [];
	export let placeholder = '';

	const dispatch = createEventDispatcher<{ change: void }>();
	$: name = secretIn(value);
	const pick = () =>
		secretAsk.set({
			sites: sites.filter((s): s is string => !!s),
			value: name ? '' : value,
			pick: (picked) => {
				value = secretKey(picked);
				dispatch('change');
			},
		});
</script>

<div class="secret-input">
	{#if name}
		<span class="name"><KeyRound size={13} /> {name}</span>
	{:else}
		<input type="password" data-secret autocomplete="off" {placeholder} bind:value on:change={() => dispatch('change')} />
	{/if}
	<button type="button" on:click={pick}>{name ? 'Change' : 'Secret…'}</button>
</div>

<style>
	.secret-input { display: flex; align-items: center; gap: 0.5rem; }
	input, .name { flex: 1; min-width: 0; height: 2rem; padding: 0 0.5rem; font-size: 0.8rem; border-radius: 0.3rem; background: transparent; color: var(--secondary-color); border: 1px solid color-mix(in srgb, var(--secondary-color) 30%, transparent); }
	.name { display: flex; align-items: center; gap: 0.4rem; background: color-mix(in srgb, #40dca5 18%, transparent); overflow: hidden; }
	button { flex: none; background: none; color: inherit; font-size: 0.72rem; text-decoration: underline; opacity: 0.8; }
</style>
