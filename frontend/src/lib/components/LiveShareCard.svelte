<script lang="ts">
	import { goto } from '$app/navigation';
	/**
	 * Share the live game view (/live). Both options expose a PUBLIC link (Tailscale
	 * Funnel / ngrok) — viewers don't install anything, they just open the URL:
	 *  - Tailscale Funnel: permanent, stable public URL.
	 *  - ngrok: temporary public URL (expires when ngrok stops).
	 * Viewers only watch; sending commands still needs the host password.
	 */
	import { electronEmitter, isElectron, ngrokStatus, remoteAccess, tailscaleStatus } from '$lib/utils/store.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { Radio } from 'lucide-svelte';

	const PATH = '/live';
	const join = (base: string | undefined) => (base ? base.replace(/\/$/, '') + PATH : '');

	$: tailscaleUrl = join($remoteAccess?.tailscale);
	$: ngrokUrl = join($remoteAccess?.ngrok);
	// The permanent link names the machine on your tailnet — hidden until asked for (e.g. on stream).
	let showTailscale = false;
	let showNgrok = false;

	let copied = '';
	async function copy(url: string, id: string) {
		if (!url) return;
		await navigator.clipboard.writeText(url);
		copied = id;
		setTimeout(() => (copied = ''), 1500);
		notifications.success('Live page link copied', 2500);
	}
	// In the app, links open in the system browser (window.open is blocked in Electron).
	const open = (url: string) => {
		if (!url) return;
		if ($isElectron) $electronEmitter.emit('OpenUrl', url);
		else window.open(url, '_blank');
	};
</script>

<div class="share-card border-secondary flex flex-col gap-3">
	<div class="share-head">
		<Radio size={16} strokeWidth={2} />
		<span class="share-title">Share live game</span>
	</div>

	<!-- Permanent (Tailscale Funnel) + QR -->
	<div class="primary-row">
		<div class="link-block primary-block">
			<div class="link-head">
				<span class="link-title">Permanent link · Tailscale</span>
				<span class="link-tag link-tag--perm">Permanent</span>
			</div>
			<p class="link-desc">Stable public link — nothing to install. Best for a link you reuse.</p>
			{#if tailscaleUrl}
				<div class="link-row">
					{#if showTailscale}
						<button class="link-url link-url--btn" data-secret on:click={() => open(tailscaleUrl)}>{tailscaleUrl}</button>
					{:else}
						<span class="link-url link-url--hidden">Hidden</span>
					{/if}
					<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => (showTailscale = !showTailscale)}>{showTailscale ? 'Hide' : 'Show'}</button>
					<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => copy(tailscaleUrl, 'ts')}>{copied === 'ts' ? 'Copied' : 'Copy'}</button>
					<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => open(tailscaleUrl)}>Open</button>
				</div>
			{:else}
				<span class="link-empty">
					{#if !$tailscaleStatus?.installed}
						Needs <b>Tailscale</b> (free): install it once and you get an address that never changes.
					{:else if !$tailscaleStatus?.authenticated}
						Tailscale is installed — log in to it to get your permanent address.
					{:else}
						Tailscale is ready — turn on <b>Funnel</b> to share this link.
					{/if}
				</span>
				<button class="btn text-xs h-7 px-3 border-secondary rounded self-start" on:click={() => goto('/settings#remote-access')}>Set up Tailscale →</button>
			{/if}
		</div>

	</div>

	<!-- Temporary (ngrok) -->
	<div class="link-block">
		<div class="link-head">
			<span class="link-title">Temporary link · ngrok</span>
			<span class="link-tag link-tag--temp">Temporary</span>
		</div>
		<p class="link-desc">Temporary public link — stops when you close ngrok.</p>
		{#if ngrokUrl}
			<div class="link-row">
				{#if showNgrok}
					<button class="link-url link-url--btn" data-secret on:click={() => open(ngrokUrl)}>{ngrokUrl}</button>
				{:else}
					<span class="link-url link-url--hidden">Hidden</span>
				{/if}
				<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => (showNgrok = !showNgrok)}>{showNgrok ? 'Hide' : 'Show'}</button>
				<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => copy(ngrokUrl, 'ng')}>{copied === 'ng' ? 'Copied' : 'Copy'}</button>
				<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => open(ngrokUrl)}>Open</button>
			</div>
		{:else}
			<span class="link-empty">
				{#if !$ngrokStatus?.installed}
					Needs <b>ngrok</b> (free) — a temporary link, nothing to install for your viewers.
				{:else if !$ngrokStatus?.authenticated}
					ngrok is installed — add your free auth token to start it.
				{:else}
					ngrok is ready — start it to get a link.
				{/if}
			</span>
			<button class="btn text-xs h-7 px-3 border-secondary rounded self-start" on:click={() => goto('/settings#remote-access')}>Set up ngrok →</button>
		{/if}
	</div>

	<p class="link-foot">Anyone with a link can <strong>watch</strong>. Controlling Froggi still needs the host password.</p>
</div>

<style>
	.share-card { padding: 1rem 1.1rem; }
	.share-head { display: flex; align-items: center; gap: 0.5rem; opacity: 0.85; }
	.share-title { font-size: 0.95rem; font-weight: 700; }

	.primary-row { display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: stretch; }
	.primary-block { flex: 1; min-width: 15rem; }

	.link-block {
		display: flex; flex-direction: column; gap: 0.4rem;
		padding: 0.7rem 0.8rem; border-radius: 0.45rem;
		background: rgba(255, 255, 255, 0.025);
	}
	.link-head { display: flex; align-items: center; gap: 0.5rem; }
	.link-title { font-size: 0.85rem; font-weight: 600; }
	.link-tag { font-size: 0.58rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; padding: 0.08rem 0.45rem; border-radius: 1rem; margin-left: auto; }
	.link-tag--perm { background: color-mix(in srgb, #4ade80 18%, transparent); color: #4ade80; }
	.link-tag--temp { background: color-mix(in srgb, #f59e0b 18%, transparent); color: #f59e0b; }
	.link-desc { font-size: 0.7rem; opacity: 0.45; line-height: 1.4; }
	.link-row {
		display: flex; align-items: center; gap: 0.35rem;
		padding: 0.3rem 0.3rem 0.3rem 0.6rem; border-radius: 0.35rem;
		background: rgba(0, 0, 0, 0.25); border: 1px solid color-mix(in srgb, var(--secondary-color) 18%, transparent);
	}
	.link-url { flex: 1; min-width: 0; font-family: monospace; font-size: 0.72rem; opacity: 0.85; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.link-empty { font-size: 0.72rem; opacity: 0.4; font-style: italic; }
	.link-foot { font-size: 0.68rem; opacity: 0.4; }
	.link-url--btn { text-align: left; background: none; border: none; color: inherit; cursor: pointer; padding: 0; }
	.link-url--btn:hover { text-decoration: underline; }
	.link-url--hidden { font-style: italic; opacity: 0.4; font-family: inherit; }
</style>
