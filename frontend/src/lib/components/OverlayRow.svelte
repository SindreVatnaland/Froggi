<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';

	// A page to show in OBS, in a window of its own or on another screen. Rows of a .frame.
	interface Props {
		path: string;
		title: string;
		/** In OBS, and of the window. */
		width: number;
		height: number;
	}

	let {
		path,
		title,
		width,
		height
	}: Props = $props();

	/** On this computer: OBS and the window work without a network, and the window stays in the app. */
	let url = $derived(`${$isElectron ? $urls?.local ?? '' : ''}${path}`);
	let other = $state(false);
</script>

<div class="row wrap">
	<div class="grow">
		<b>{title}</b>
		{#if $isElectron}<span class="note">{url}</span>{/if}
	</div>
	<button class="btn" onclick={() => window.open(`${url}?popup=1`, '_blank', `width=${width},height=${height}`)}>Open window</button>
	<button class="btn" aria-expanded={other} onclick={() => (other = !other)}>Another device</button>
	<ObsIntegration {url} {title} {width} {height} />
</div>
{#if other}<OtherDevice {path} />{/if}
