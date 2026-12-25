<script module lang="ts">
	import { writable } from 'svelte/store';
	/** Open the Buy Me a Coffee modal from anywhere (navbar button, Home card). */
	export const bmcOpen = writable(false);
</script>

<script lang="ts">
	import { fade, fly } from 'svelte/transition';
	import { ExternalLink, X } from 'lucide-svelte';
	import { electronEmitter, isElectron } from '$lib/utils/store.svelte';

	// One modal for the whole app: the Buy Me a Coffee widget page embedded, plus a button that opens
	// the page in the system browser (links clicked inside the embed open there too — see main.ts).
	const BMC_SLUG = 'sindrevatnw';
	const BMC_URL = `https://buymeacoffee.com/${BMC_SLUG}`;
	const BMC_EMBED = `https://www.buymeacoffee.com/widget/page/${BMC_SLUG}?description=Support%20Froggi&color=%23FFDD00`;

	const close = () => bmcOpen.set(false);
	function openBmc() {
		if ($isElectron) $electronEmitter.emit('OpenUrl', BMC_URL);
		else window.open(BMC_URL, '_blank');
	}
</script>

{#if $bmcOpen}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="bmc-backdrop" onclick={(e) => e.target === e.currentTarget && close()} onkeydown={(e) => e.key === 'Escape' && close()} transition:fade|global={{ duration: 150 }}>
		<div class="dialog bmc-modal" in:fly|global={{ y: 16, duration: 200 }}>
			<div class="bmc-head">
				<span class="bmc-title"><img src="/image/icons/bmc-cup-yellow.svg" alt="" /><span class="font-cookie">Buy me a coffee</span></span>
				<button class="btn-quiet" onclick={close} aria-label="Close"><X size={16} /></button>
			</div>
			<p>Froggi is free. If it helps your stream or tournament, a coffee keeps it going. Thank you!</p>
			<div class="bmc-embed">
				<iframe title="Buy me a coffee" src={BMC_EMBED} loading="lazy"></iframe>
			</div>
			<button class="bmc bmc-cta" onclick={openBmc}>
				<img src="/image/icons/bmc-cup.svg" alt="" />
				<span class="font-cookie">Buy me a coffee</span>
				<ExternalLink size={16} strokeWidth={2.2} />
			</button>
			<p class="note text-center">Opens buymeacoffee.com in your browser.</p>
		</div>
	</div>
{/if}

<style>
	.bmc-backdrop {
		position: fixed; inset: 0; background: rgba(0, 0, 0, 0.6); z-index: 60;
		display: flex; align-items: center; justify-content: center; padding: 1rem;
	}
	.bmc-modal { width: min(90cqw, 27.5rem); max-height: 92vh; overflow-y: auto; }
	.bmc-head { display: flex; align-items: center; justify-content: space-between; }
	.bmc-title { display: flex; align-items: center; gap: 0.5rem; font-size: 1.9rem; line-height: 1; }
	.bmc-title img { height: 1.7rem; }
	.bmc-embed { flex: none; width: 100%; height: 380px; max-height: 50vh; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.375rem; background: #fff; }
	.bmc-embed iframe { width: 100%; height: 100%; border: 0; display: block; }
	.bmc-cta { display: flex; flex: none; align-items: center; justify-content: center; gap: 0.6rem; height: 3rem; border-radius: 0.25rem; font-size: 1.6rem; }
	.bmc-cta img { height: 1.6rem; }
</style>
