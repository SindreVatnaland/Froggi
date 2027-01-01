<script lang="ts">
	import { electronEmitter, tailscaleStatus } from '$lib/utils/store.svelte';

	/** The button for Tailscale while it is off or signed out. What it does shows at once; the page to sign in on opens in the browser. */
	interface Props {
		main?: boolean;
	}

	let { main = false }: Props = $props();

	let step = $derived($tailscaleStatus?.step);
</script>

<button class="btn" class:btn-main={main} disabled={step === 'asked'} onclick={() => $electronEmitter.emit('TailscaleUp')}>
	{step === 'asked' ? 'One moment…' : step === 'browser' ? 'Open the page again' : $tailscaleStatus?.off ? 'Turn on' : 'Sign in'}
</button>
