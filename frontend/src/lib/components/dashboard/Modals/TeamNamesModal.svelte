<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, teamNames } from '$lib/utils/store.svelte';

	// Doubles team names. Empty = automatic "Tag & Tag".
	export let open: boolean;
	export let placeholders: [string, string];
	let names: [string, string] = ['', ''];
	const fill = () => (names = [...$teamNames] as [string, string]); // once, as it opens: typing isn't wiped by an update
	$: if (open) fill();

	const save = () => {
		$electronEmitter.emit('SetTeamNames', names);
		open = false;
	};
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Team names</p>
		<label class="prop"><span>Team 1</span><input class="field" placeholder={placeholders[0]} bind:value={names[0]} /></label>
		<label class="prop"><span>Team 2</span><input class="field" placeholder={placeholders[1]} bind:value={names[1]} /></label>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" on:click={save}>Save</button>
		</div>
	</div>
</Modal>
