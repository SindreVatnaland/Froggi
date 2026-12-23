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
		<span class="field name"><KeyRound size={14} /> {name}</span>
	{:else}
		<input class="field flex-1" type="password" data-secret autocomplete="off" {placeholder} bind:value on:change={() => dispatch('change')} />
	{/if}
	<button class="btn" type="button" on:click={pick}>{name ? 'Change' : 'Secret…'}</button>
</div>

<style>
	.secret-input { display: flex; align-items: center; gap: 0.5rem; }
	.name { display: flex; flex: 1; align-items: center; gap: 0.4rem; background: var(--tint-color); overflow: hidden; }
</style>
