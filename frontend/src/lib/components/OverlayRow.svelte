<script lang="ts">
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import QrReveal from '$lib/components/QrReveal.svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';

	// A page to show in OBS, in a window of its own or on another screen. Rows of a .frame.
	export let url: string;
	export let title: string;
	/** In OBS, and of the window. */
	export let width: number;
	export let height: number;

	let showQr = false;
</script>

<div class="row wrap">
	<div class="grow">
		<b>{title}</b>
		<span class="note"><SecretUrl value={url} /></span>
	</div>
	<button class="btn" on:click={() => window.open(`${url}?popup=1`, '_blank', `width=${width},height=${height}`)}>Open window</button>
	<button class="btn" on:click={() => (showQr = !showQr)}>{showQr ? 'Hide QR' : 'QR code'}</button>
	<ObsIntegration {url} {title} {width} {height} />
</div>
{#if showQr}
	<div class="row">
		<QrReveal value={url} size={140} />
		<p class="grow">Scan to open it on your phone or another screen.</p>
	</div>
{/if}
