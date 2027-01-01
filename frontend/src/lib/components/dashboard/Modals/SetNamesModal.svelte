<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { electronEmitter, strikeState } from '$lib/utils/store.svelte';
	import { canSwap } from '$lib/utils/strikeSides';
	import { watch } from '$lib/utils/watch.svelte';

	// Names of the running set — players can type their own on their phone; the host overwrites here.
	interface Props {
		open: boolean;
	}

	let { open = $bindable() }: Props = $props();
	let names: [string, string] = $state(['', '']);
	/** They sit the other way round: the phones and what they picked change sides with the names. */
	let turned = false;
	/** As it was when the dialog opened. */
	let before: { names: [string, string]; swapped: boolean };
	const fill = () => { // once, as it opens: typing isn't wiped by an update
		names = [$strikeState?.p1Name ?? '', $strikeState?.p2Name ?? ''];
		before = { names: [...names], swapped: !!$strikeState?.sidesSwapped }; // a copy: typing changes `names` in place
		turned = false;
	};
	const swap = () => {
		names = [names[1], names[0]];
		turned = !turned;
	};

	const save = () => {
		const [one, two] = before.names;
		if (names[0] === two && names[1] === one && one !== two) turned = true; // typed instead of swapped
		if (turned) $electronEmitter.emit('StrikePeople', !before.swapped);
		// A game that began meanwhile may have turned them round by itself: each name goes to its person.
		const moved = turned || !!$strikeState?.sidesSwapped !== before.swapped;
		const [first, second] = turned ? [names[1], names[0]] : names;
		if (first !== one) $electronEmitter.emit('StrikeSetName', moved ? 2 : 1, first);
		if (second !== two) $electronEmitter.emit('StrikeSetName', moved ? 1 : 2, second);
		open = false;
	};

	/** Without names and characters nothing would be seen of it. */
	let swappable = $derived(canSwap(names, [], [], Object.values($strikeState?.characters ?? {})));

	watch(() => open, (now) => {
		if (now) fill();
	});
</script>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog">
		<p class="dialog-title">Names in this set</p>
		<label class="prop"><span>Player 1</span><input class="field" bind:value={names[0]} /></label>
		<label class="prop"><span>Player 2</span><input class="field" bind:value={names[1]} /></label>
		<div class="dialog-actions">
			<button class="btn swap" disabled={!swappable} onclick={swap}>Swap</button>
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" onclick={save}>Save</button>
		</div>
	</div>
</Modal>

<style>
	.swap { margin-right: auto; }
</style>
