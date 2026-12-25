<script lang="ts">
	import QrCode from './QrCode.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	// A QR code of a link to this machine (phones, remote access): hidden until clicked, then drawn
	// large and black-on-white with a quiet zone so phones read it reliably at any display size.
	interface Props {
		value: string;
		/** Display size in CSS px. */
		size?: number;
		hidden?: boolean;
		text?: string;
	}

	let {
		value,
		size = 120,
		hidden = true,
		text = 'Show QR'
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let revealed = $state(!hidden);
	// A new link (e.g. Local → Remote tab) starts hidden again.
	watch(() => value, () => {
		revealed = !hidden;
	});
</script>

<div class="qr" style:width="{size}px" style:height="{size}px" data-secret={revealed || undefined}>
	{#if revealed}
		<QrCode {value} />
	{:else}
		<button type="button" class="qr-hidden" onclick={(e) => { e.stopPropagation(); revealed = true; }}>{text}</button>
	{/if}
</div>

<style>
	.qr { position: relative; flex-shrink: 0; }
	.qr :global(svg) { width: 100%; height: 100%; display: block; border-radius: 0.25rem; }
	.qr-hidden {
		width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
		border: 1px dashed var(--line-color); border-radius: 0.25rem; cursor: pointer;
		padding: 0.5rem; font-size: 0.75rem; font-weight: 600; line-height: 1.35; color: var(--muted-color);
	}
	.qr-hidden:hover { background: var(--tint-color); color: var(--secondary-color); }
</style>
