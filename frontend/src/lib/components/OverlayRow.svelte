<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';

	// A page to show in OBS, in a window of its own or on another screen. Rows of a .frame.
	export let path: string;
	export let title: string;
	/** In OBS, and of the window. */
	export let width: number;
	export let height: number;

	/** On this computer: OBS and the window work without a network, and the window stays in the app. */
	$: url = `${$isElectron ? $urls?.local ?? '' : ''}${path}`;
	let other = false;
</script>

<div class="row wrap">
	<div class="grow">
		<b>{title}</b>
		{#if $isElectron}<span class="note">{url}</span>{/if}
	</div>
	<button class="btn" on:click={() => window.open(`${url}?popup=1`, '_blank', `width=${width},height=${height}`)}>Open window</button>
	<button class="btn" aria-expanded={other} on:click={() => (other = !other)}>Another device</button>
	<ObsIntegration {url} {title} {width} {height} />
</div>
{#if other}<OtherDevice {path} />{/if}
