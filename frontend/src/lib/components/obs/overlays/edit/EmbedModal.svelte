<script lang="ts">
	import OtherDevice from '$lib/components/OtherDevice.svelte';
	import { page } from '$lib/utils/pageStore';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { isElectron, urls } from '$lib/utils/store.svelte';
	import ObsIntegration from '$lib/components/obs/ObsIntegration.svelte';
	import { copyText } from '$lib/utils/copyText';
	import { getOverlayById } from './OverlayHandler.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	let overlayTitle = $state('');
	let overlayAspectRatio: { width: number; height: number } = $state({ width: 1920, height: 1080 });

	interface Props {
		title?: string;
		overlayId?: string;
		open: boolean;
	}

	let { title = 'Add to OBS', overlayId = $page.params.overlay, open = $bindable() }: Props = $props();
	let path = $derived(`/obs/overlay/${overlayId}`);
	let localUrl = $derived(`${$urls?.local}${path}`);
	let ratio = $derived(overlayAspectRatio.width / overlayAspectRatio.height);
	/** The size to type into OBS: the short side is 1080. */
	let size = $derived(ratio >= 1 ? [Math.round(1080 * ratio), 1080] : [1080, Math.round(1080 / ratio)]);

	watch(() => overlayId, (id) => {
		getOverlayById(id).then((o) => {
			if (!o) return;
			overlayTitle = o.title;
			overlayAspectRatio = o.aspectRatio;
		});
	});
</script>

<Modal {open} onclose={() => (open = false)}>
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
				<button onclick={() => copyText(localUrl).then(() => notifications.success('Copied', 2000))} class="btn">Copy</button>
			</div>
			<OtherDevice {path} onclick={() => (open = false)} />
		</div>
	</div>
</Modal>
