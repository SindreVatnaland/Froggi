<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, startgg } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		open: boolean;
	}

	let { open = $bindable() }: Props = $props();
	let token = $state('');
	let asking = $state(false);
	const clear = () => {
		token = '';
		asking = false;
	};

	const connect = () => {
		asking = true;
		$electronEmitter.emit('StartggConnect', token);
	};
	// The answer: connected, or what is wrong with it.
	const answered = (user: string | null | undefined, problem: string | null | undefined) => {
		if (!asking || (!user && !problem)) return;
		asking = false;
		if (user) open = false;
	};

	watch(() => open, (now) => {
		if (now) clear();
	});
	watch(() => [$startgg?.user, $startgg?.problem] as const, ([user, problem]) => answered(user, problem));
</script>

<Modal {open} onclose={() => (open = false)}>
	<form class="dialog" onsubmit={prevent(connect)}>
		<p class="dialog-title">Connect start.gg</p>
		<ol>
			<li>On start.gg, click your picture at the bottom left, then <a class="underline" href="https://start.gg/admin/profile/developer" target="_blank" rel="noreferrer">Developer Settings</a>.</li>
			<li>Under <b>Personal Access Tokens</b>, press <b>Create new token</b>. Name it “Froggi” and press <b>Save</b>.</li>
			<li>
				<label>Copy it, you only see it once. Paste it here: <input class="field" type="password" data-secret autocomplete="off" bind:value={token} /></label>
			</li>
		</ol>
		{#if $startgg?.problem && !asking && !$startgg.user}
			<p class="status"><span class="dot dot-danger"></span> {$startgg.problem}</p>
		{/if}
		<p class="note">It works like your password and stays on this computer.</p>
		<div class="dialog-actions">
			<button class="btn" type="button" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" disabled={!token.trim() || asking}>{asking ? 'Connecting…' : 'Connect'}</button>
		</div>
	</form>
</Modal>

<style>
	ol { display: flex; flex-direction: column; gap: 0.75rem; margin: 0; padding-left: 1.25rem; list-style: decimal; }
	label { display: flex; flex-direction: column; gap: 0.375rem; }
	.status { display: flex; align-items: center; gap: 0.5rem; }
</style>
