<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import { page } from '$app/stores';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	// @ts-ignore
	import Clipboard from 'svelte-clipboard';
	import { getOverlayById } from './OverlayHandler.svelte';

	export let title = 'Add to OBS';
	export let overlayId: string = $page.params.overlay;
	$: path = `/obs/overlay/${overlayId}`;
	$: localUrl = `${$urls?.local}${path}`;

	let overlayTitle = '';
	let overlayAspectRatio: { width: number; height: number } = { width: 1920, height: 1080 };
	$: ratio = overlayAspectRatio.width / overlayAspectRatio.height;
	/** The size to type into OBS: the short side is 1080. */
	$: size = ratio >= 1 ? [Math.round(1080 * ratio), 1080] : [1080, Math.round(1080 / ratio)];
	$: getOverlayById(overlayId).then(o => {
		if (!o) return;
		overlayTitle = o.title;
		overlayAspectRatio = o.aspectRatio;
	});

	export let open: boolean;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 36rem); overflow-y: auto;">
		<p class="dialog-title">{title}</p>
		<div class="frame">
			{#if $isElectron}
				<div class="row">
					<span class="grow"><b>With one click</b><span class="note">Into the scene that is open in OBS</span></span>
					<ObsIntegration url={localUrl} title={overlayTitle} width={overlayAspectRatio.width} height={overlayAspectRatio.height} cls="btn btn-main" />
				</div>
			{/if}
			<div class="row">
				<span class="grow"><b>By hand</b><span class="note">A Browser source, {size[0]} wide and {size[1]} high, with this address</span><span class="note block break-all">{localUrl}</span></span>
				<Clipboard text={localUrl} let:copy on:copy={() => notifications.success('Copied', 2000)}>
					<button on:click={copy} class="btn">Copy</button>
				</Clipboard>
			</div>
			<OtherDevice {path} on:click={() => (open = false)} />
		</div>
	</div>
</Modal>
