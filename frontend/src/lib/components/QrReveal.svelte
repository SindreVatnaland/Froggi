<script lang="ts">
	// @ts-ignore
	import QrCode from 'svelte-qrcode';

	// A QR code of a link to this machine (phones, remote access): hidden until clicked, then drawn
	// large and black-on-white with a quiet zone so phones read it reliably at any display size.
	export let value: string;
	/** Display size in CSS px. */
	export let size = 120;
	export let hidden = true;

	let revealed = !hidden;
	// A new link (e.g. Local → Remote tab) starts hidden again.
	const resetFor = (_value: string) => (revealed = !hidden);
	$: resetFor(value);
</script>

<div class="qr" style:width="{size}px" style:height="{size}px" data-secret={revealed || undefined}>
	{#if revealed}
		<QrCode {value} size={String(Math.max(320, size * 4))} padding={16} color="#000000" background="#ffffff" />
	{:else}
		<button type="button" class="qr-hidden" on:click|stopPropagation={() => (revealed = true)}>Show QR</button>
	{/if}
</div>

<style>
	.qr { position: relative; flex-shrink: 0; }
	.qr :global(img) { width: 100%; height: 100%; display: block; border-radius: 0.25rem; image-rendering: pixelated; }
	.qr-hidden {
		width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;
		border: 1px dashed var(--line-color); border-radius: 0.25rem; cursor: pointer;
		font-size: 0.75rem; font-weight: 600; color: var(--muted-color);
	}
	.qr-hidden:hover { background: var(--tint-color); color: var(--secondary-color); }
</style>
