<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, teamNames } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// Doubles team names. Empty = automatic "Tag & Tag".
	interface Props {
		open: boolean;
		placeholders: [string, string];
	}

	let { open = $bindable(), placeholders }: Props = $props();
	let names: [string, string] = $state(['', '']);
	const fill = () => (names = [...$teamNames] as [string, string]);

	const save = () => {
		$electronEmitter.emit('SetTeamNames', names);
		open = false;
	};
 // once, as it opens: typing isn't wiped by an update
	watch(() => open, (now) => {
		if (now) fill();
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Team names</p>
		<label class="prop"><span>Team 1</span><input class="field" placeholder={placeholders[0]} bind:value={names[0]} /></label>
		<label class="prop"><span>Team 2</span><input class="field" placeholder={placeholders[1]} bind:value={names[1]} /></label>
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" onclick={save}>Save</button>
		</div>
	</div>
</Modal>
