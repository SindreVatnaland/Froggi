<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, flows, isElectron, nextSecretAsks, secretAsk, secrets, webhookProfiles } from '$lib/utils/store.svelte';
	import { isPartOf, nameFor, secretProblem, secretsIn, siteOf, sitesWith } from '$lib/utils/secrets';
	import { webSenders } from '$lib/utils/flowEngine';
	import { activeKeyField } from '$lib/components/flows/KeyField.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// Adds a secret, gives one a new value, or picks one for the card that asked ($secretAsk). The value goes to Froggi's
	// main process and never comes back. On other devices it only picks: values are typed on the computer Froggi runs on.
	let typed: string | null = $state(null); // the name; null = Froggi suggests one
	let value = $state('');
	/** Counts up: each time with new fields, so the cursor is in the right one. */
	let opened = $state(0);

	/** Back to where somebody was typing when an AI asked. */
	let back: (() => void) | undefined;
	function start(ask: NonNullable<typeof $secretAsk>) {
		const at = document.activeElement as HTMLElement | null;
		back = ask.back ?? (at?.closest('.key-field') ? $activeKeyField?.focus : () => at?.focus());
		opened++;
		typed = null;
		value = /your|^<.*>$/i.test(ask.value ?? '') ? '' : ask.value ?? ''; // "YOUR-HOMEY-ID" only shows where it goes
	}

	/** Selected, so pasting takes its place: nobody sees from the dots that something is there already. */
	const ready = (input: HTMLInputElement, isFirst: boolean) => {
		if (!isFirst) return;
		input.focus();
		input.select();
	};

	const close = () => {
		const [next = null, ...rest] = $nextSecretAsks;
		value = '';
		nextSecretAsks.set(rest);
		secretAsk.set(next);
		back?.();
		back = undefined;
	};
	const pick = (picked: string) => {
		$secretAsk?.pick?.(picked);
		close();
	};
	const save = () => {
		if (problem) return;
		$electronEmitter.emit('SecretSave', name.trim(), value, $secretAsk?.sites ?? []);
		pick(name.trim());
	};
	let known = $derived($secrets ?? []);
	let senders = $derived(webSenders($flows, $webhookProfiles));
	let taken = $derived([...known.map((s) => s.name), ...secretsIn(senders.flatMap((s) => s.requests))]);
	let suggested = $derived($secretAsk?.sites[0] ?? siteOf(value));
	let name = $derived($secretAsk?.name ?? typed ?? (suggested ? nameFor(suggested, taken) : ''));
	let existing = $derived(known.find((s) => s.name === name.trim()));
	let partIn = $derived(siteOf(value) ? senders.find((s) => s.requests.some((r) => isPartOf(r.url, name.trim()))) : undefined);
	let problem = $derived(secretProblem(name.trim(), value) ?? (partIn ? `"${name}" is only a part of the address in "${partIn.name}". Paste the new address there.` : null));

	watch(() => $secretAsk, (ask) => { if (ask) start(ask); });
</script>

<!-- Above everything else: it also opens from the webhook window. -->
<div class="top">
	<Modal open={!!$secretAsk} onclose={close}>
		{#key opened}
		<form class="dialog" onsubmit={prevent(save)}>
			<p class="dialog-title">{existing?.added && $secretAsk?.name ? `New value for "${name}"` : $secretAsk?.name ? `Add the secret "${name}"` : $secretAsk?.pick && known.length ? 'Secrets' : 'Add a secret'}</p>
			{#if $secretAsk?.why}<p>Your AI asks for this: “{$secretAsk.why}” It only sees the name.</p>{/if}

			{#if $secretAsk?.pick && known.length}
				<div class="labelled">
					<p class="note">Use one you have</p>
					<div class="choices">
						{#each known as s (s.name)}<button type="button" class="choice" onclick={() => pick(s.name)}>{s.name}</button>{/each}
					</div>
				</div>
			{/if}

			{#if $isElectron}
				{#if $secretAsk?.pick && known.length}<p>Or add one</p>{/if}
				{#if !$secretAsk?.name}
					<label class="labelled">
						<span class="note">Name</span>
						<input class="field" type="text" autocomplete="off" placeholder="homey" value={name} oninput={(e) => (typed = e.currentTarget.value)} use:ready={!name} />
					</label>
				{/if}
				<label class="labelled">
					<span class="note">Value</span>
					<input class="field" type="password" data-secret autocomplete="off" placeholder="A password, token or private address" bind:value use:ready={!!name} />
				</label>
				<!-- Somebody else wrote where it goes: an AI, or the card that waits for it. -->
				{#if $secretAsk?.name && $secretAsk.sites.length}<p>Only sent to <strong>{sitesWith(value, $secretAsk.sites, existing).join(' and ')}</strong></p>{/if}
				{#if existing && !$secretAsk?.name}<p class="note">Saving replaces the one with this name.</p>{/if}
				{#if value && problem}<p class="note">{problem}</p>{/if}
			{:else}
				<p>Add new ones on the computer Froggi runs on.</p>
			{/if}

			<div class="dialog-actions">
				<button type="button" class="btn" onclick={close}>Cancel</button>
				{#if $isElectron}<button type="submit" class="btn btn-main" disabled={!!problem}>Save</button>{/if}
			</div>
		</form>
		{/key}
	</Modal>
</div>

<style>
	.top { position: relative; z-index: 200; }
	p { overflow-wrap: anywhere; }
	.dialog-title { padding-right: 1rem; }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
	.labelled { display: flex; flex-direction: column; gap: 0.35rem; }
</style>
