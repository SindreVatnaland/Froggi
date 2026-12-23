<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import Modal from '../Modal.svelte';

	export let open: boolean;

	let anywhere = false;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 32rem); overflow-y: auto;">
		<p class="dialog-title">Mobile app</p>
		<div class="frame"><OtherDevice title="Scan it with your phone" bind:anywhere on:click={() => (open = false)} /></div>
		<p class="note">“Add to Home Screen” keeps it as an app.</p>
		{#if anywhere}
			<p class="note">Anyone with the address can watch. Controlling Froggi needs your host password.</p>
		{:else}
			<p class="note">Stopped working? Scan the code again.</p>
		{/if}
	</div>
</Modal>
