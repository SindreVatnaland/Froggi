<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, flows, isElectron, secretAsk, secrets, webhookProfiles } from '$lib/utils/store.svelte';
	import { nameFor, secretProblem, secretsIn, siteOf, type SecretAsk } from '$lib/utils/secrets';
	import { webSenders } from '$lib/utils/flowEngine';

	// Adds a secret, gives one a new value, or picks one for the card that asked ($secretAsk). The value goes to Froggi's
	// main process and never comes back. On other devices it only picks: values are typed on the computer Froggi runs on.
	let typed: string | null = null; // the name; null = Froggi suggests one
	let value = '';
	let site = '';

	$: known = $secrets ?? [];
	$: taken = [...known.map((s) => s.name), ...secretsIn(webSenders($flows, $webhookProfiles).flatMap((s) => s.requests))];
	$: if ($secretAsk) start($secretAsk);
	function start(ask: SecretAsk) {
		typed = null;
		value = /your|^<.*>$/i.test(ask.value ?? '') ? '' : ask.value ?? ''; // "YOUR-HOMEY-ID" only shows where it goes
		site = '';
	}

	/** Selected, so pasting takes its place: nobody sees from the dots that something is there already. */
	const ready = (input: HTMLInputElement) => {
		input.focus();
		input.select();
	};

	$: suggested = $secretAsk?.sites[0] ?? siteOf(value) ?? siteOf(site);
	$: name = $secretAsk?.name ?? typed ?? (suggested ? nameFor(suggested, taken) : '');
	$: existing = known.find((s) => s.name === name.trim());
	$: given = [...new Set([...($secretAsk?.sites ?? []), ...(existing?.sites ?? [])])];
	// A whole address is only for its own site.
	$: ownSite = given.length ? null : siteOf(value);
	$: sites = given.length ? given : [ownSite ?? siteOf(site)].filter((s): s is string => !!s);
	$: problem = secretProblem(name.trim(), value, sites, known);

	const close = () => {
		value = '';
		secretAsk.set(null);
	};
	const pick = (picked: string) => {
		$secretAsk?.pick?.(picked);
		close();
	};
	const save = () => {
		if (problem) return;
		$electronEmitter.emit('SecretSave', name.trim(), value, sites);
		pick(name.trim());
	};
</script>

<!-- Above everything else: it also opens from the webhook window. -->
<div class="top">
	<Modal open={!!$secretAsk} on:close={close}>
		<form class="confirm-box background-primary-color border-secondary text-secondary-color" on:submit|preventDefault={save}>
			<p class="title">{existing?.added && $secretAsk?.name ? `New value for "${name}"` : $secretAsk?.name ? `Add the secret "${name}"` : $secretAsk?.pick && known.length ? 'Secrets' : 'Add a secret'}</p>
			{#if $secretAsk?.why}<p class="body">Your AI asks for this: “{$secretAsk.why}” It only gets to see the name.</p>{/if}

			{#if $secretAsk?.pick && known.length}
				<div class="field">
					<p class="label">Use one you have</p>
					<div class="chips">
						{#each known as s (s.name)}<button type="button" class="chip" title={`Only sent to ${s.sites.join(' and ')}`} on:click={() => pick(s.name)}>{s.name}</button>{/each}
					</div>
				</div>
			{/if}

			{#if $isElectron}
				<p class="body">{$secretAsk?.pick && known.length ? 'Or add one: a' : 'A'} password, token or private address. Froggi keeps it encrypted, and only its name is shown from then on.</p>
				<label class="field">
					<span class="label">Value</span>
					<input class="border-secondary" type="password" data-secret autocomplete="off" placeholder="Paste it here" bind:value use:ready />
				</label>
				{#if given.length || ownSite}
					<p class="site">Only sent to <strong>{sites.join(' and ')}</strong></p>
				{:else}
					<label class="field">
						<span class="label">Only for this site</span>
						<input class="border-secondary" type="text" autocomplete="off" placeholder="https://api.example.com" bind:value={site} />
					</label>
				{/if}
				{#if !$secretAsk?.name}
					<label class="field">
						<span class="label">Name</span>
						<input class="border-secondary" type="text" autocomplete="off" placeholder="homey" value={name} on:input={(e) => (typed = e.currentTarget.value)} />
					</label>
					{#if existing}<p class="hint">You have one with this name. Saving gives it this value.</p>{/if}
				{/if}
				{#if value && problem}<p class="hint">{problem}</p>{/if}
			{:else}
				<p class="body">New ones are added on the computer Froggi runs on.</p>
			{/if}

			<div class="actions">
				<button type="button" class="btn text-sm h-9 px-5 border-secondary rounded" on:click={close}>Cancel</button>
				{#if $isElectron}<button type="submit" class="btn text-sm h-9 px-5 border-secondary rounded confirm-ok" disabled={!!problem}>Save</button>{/if}
			</div>
		</form>
	</Modal>
</div>

<style>
	.top { position: relative; z-index: 200; }
	.confirm-box { padding: 1.25rem 1.5rem; width: min(90vw, 400px); max-height: 90vh; overflow-y: auto; display: flex; flex-direction: column; gap: 0.9rem; border-radius: 0.25rem; }
	.title { font-weight: 600; overflow-wrap: anywhere; padding-right: 1rem; }
	.body { font-size: 0.85rem; line-height: 1.5; opacity: 0.8; overflow-wrap: anywhere; }
	.field { display: flex; flex-direction: column; gap: 0.35rem; }
	.label { font-size: 0.7rem; opacity: 0.6; }
	input { height: 2.25rem; padding: 0 0.75rem; background: transparent; color: inherit; font-size: 0.9rem; min-width: 0; }
	.site { font-size: 0.85rem; overflow-wrap: anywhere; }
	.hint { font-size: 0.75rem; opacity: 0.6; }
	.chips { display: flex; flex-wrap: wrap; gap: 0.35rem; }
	.chip { font-size: 0.8rem; padding: 0.2rem 0.65rem; border-radius: 1rem; border: 1px solid var(--secondary-color); color: var(--secondary-color); background: color-mix(in srgb, var(--secondary-color) 12%, transparent); }
	.actions { display: flex; gap: 0.5rem; justify-content: flex-end; }
	.confirm-ok { background-color: var(--secondary-color); color: var(--primary-color); }
	button:disabled { opacity: 0.4; }
</style>
