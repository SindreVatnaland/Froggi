<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, flows, isElectron, secretAsk, secrets, webhookProfiles } from '$lib/utils/store.svelte';
	import { nameFor, secretProblem, secretsIn, siteOf } from '$lib/utils/secrets';
	import { webSenders } from '$lib/utils/flowEngine';
	import { activeKeyField } from '$lib/components/flows/KeyField.svelte';

	// Adds a secret, gives one a new value, or picks one for the card that asked ($secretAsk). The value goes to Froggi's
	// main process and never comes back. On other devices it only picks: values are typed on the computer Froggi runs on.
	let typed: string | null = null; // the name; null = Froggi suggests one
	let value = '';
	let site = '';

	$: known = $secrets ?? [];
	$: taken = [...known.map((s) => s.name), ...secretsIn(webSenders($flows, $webhookProfiles).flatMap((s) => s.requests))];
	$: if ($secretAsk) start($secretAsk);
	/** Back to where somebody was typing when an AI asked. */
	let back: (() => void) | undefined;
	function start(ask: NonNullable<typeof $secretAsk>) {
		const at = document.activeElement as HTMLElement | null;
		back = ask.back ?? (at?.isContentEditable ? $activeKeyField?.focus : () => at?.focus());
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
		back?.();
		back = undefined;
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
		<form class="dialog" on:submit|preventDefault={save}>
			<p class="dialog-title">{existing?.added && $secretAsk?.name ? `New value for "${name}"` : $secretAsk?.name ? `Add the secret "${name}"` : $secretAsk?.pick && known.length ? 'Secrets' : 'Add a secret'}</p>
			{#if $secretAsk?.why}<p>Your AI asks for this: “{$secretAsk.why}” It only sees the name.</p>{/if}

			{#if $secretAsk?.pick && known.length}
				<div class="labelled">
					<p class="note">Use one you have</p>
					<div class="choices">
						{#each known as s (s.name)}<button type="button" class="choice" title={`Only sent to ${s.sites.join(' and ')}`} on:click={() => pick(s.name)}>{s.name}</button>{/each}
					</div>
				</div>
			{/if}

			{#if $isElectron}
				{#if $secretAsk?.pick && known.length}<p>Or add one</p>{/if}
				<label class="labelled">
					<span class="note">Value</span>
					<input class="field" type="password" data-secret autocomplete="off" placeholder="A password, token or private address" bind:value use:ready />
				</label>
				{#if given.length || ownSite}
					<p>Only sent to <strong>{sites.join(' and ')}</strong></p>
				{:else}
					<label class="labelled">
						<span class="note">Only for this site</span>
						<input class="field" type="text" autocomplete="off" placeholder="https://api.example.com" bind:value={site} />
					</label>
				{/if}
				{#if !$secretAsk?.name}
					<label class="labelled">
						<span class="note">Name</span>
						<input class="field" type="text" autocomplete="off" placeholder="homey" value={name} on:input={(e) => (typed = e.currentTarget.value)} />
					</label>
					{#if existing}<p class="note">Saving replaces the one with this name.</p>{/if}
				{/if}
				{#if value && problem}<p class="note">{problem}</p>{/if}
			{:else}
				<p>Add new ones on the computer Froggi runs on.</p>
			{/if}

			<div class="dialog-actions">
				<button type="button" class="btn" on:click={close}>Cancel</button>
				{#if $isElectron}<button type="submit" class="btn btn-main" disabled={!!problem}>Save</button>{/if}
			</div>
		</form>
	</Modal>
</div>

<style>
	.top { position: relative; z-index: 200; }
	p { overflow-wrap: anywhere; }
	.dialog-title { padding-right: 1rem; }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
	.labelled { display: flex; flex-direction: column; gap: 0.35rem; }
</style>
