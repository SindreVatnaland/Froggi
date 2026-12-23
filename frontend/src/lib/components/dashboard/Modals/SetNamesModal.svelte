<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, strikeState } from '$lib/utils/store.svelte';

	// Names of the running set — players can type their own on their phone; the host overwrites here.
	export let open: boolean;
	let names: [string, string] = ['', ''];
	const fill = () => (names = [$strikeState?.p1Name ?? '', $strikeState?.p2Name ?? '']); // once, as it opens: typing isn't wiped by an update
	$: if (open) fill();

	const save = () => {
		if (names[0] !== $strikeState?.p1Name) $electronEmitter.emit('StrikeSetName', 1, names[0]);
		if (names[1] !== $strikeState?.p2Name) $electronEmitter.emit('StrikeSetName', 2, names[1]);
		open = false;
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Names in this set</p>
		<label class="prop"><span>Player 1</span><input class="field" bind:value={names[0]} /></label>
		<label class="prop"><span>Player 2</span><input class="field" bind:value={names[1]} /></label>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" on:click={save}>Save</button>
		</div>
	</div>
</Modal>
