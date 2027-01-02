<script lang="ts">
	import { KeyRound } from 'lucide-svelte';
	import { secretAsk } from '$lib/utils/store.svelte';
	import { secretIn, secretKey } from '$lib/utils/secrets';

	// A token or password of a web request: a secret by its name, or typed (Froggi makes it a secret when it is saved).
	interface Props {
		value?: string;
		/** Where it will be sent, when that is known. */
		sites?: (string | null)[];
		placeholder?: string;
		onchange?: () => void;
	}

	let { value = $bindable(''), sites = [], placeholder = '', onchange }: Props = $props();

	let name = $derived(secretIn(value));
	const pick = () =>
		secretAsk.set({
			sites: sites.filter((s): s is string => !!s),
			value: name ? '' : value,
			pick: (picked) => {
				value = secretKey(picked);
				onchange?.();
			},
		});
</script>

<div class="secret-input">
	{#if name}
		<span class="field name"><KeyRound size={14} /> {name}</span>
	{:else}
		<input class="field flex-1" type="password" data-secret autocomplete="off" {placeholder} bind:value onchange={() => onchange?.()} />
	{/if}
	<button class="btn" type="button" onclick={pick}>{name ? 'Change' : 'Use a secret'}</button>
</div>

<style>
	.secret-input { display: flex; align-items: center; gap: 0.5rem; }
	.name { display: flex; flex: 1; align-items: center; gap: 0.4rem; background: var(--tint-color); overflow: hidden; }
</style>
