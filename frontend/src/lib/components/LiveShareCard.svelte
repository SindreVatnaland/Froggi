<script lang="ts">
	import { copyText } from '$lib/utils/copyText';
	/**
	 * Share the live game view (/live). Both links are public and viewers install nothing: Tailscale Funnel's never
	 * changes, ngrok's lives until ngrok stops. The same address opens the rest of Froggi too, without the password only to look.
	 */
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { electronEmitter, isElectron, ngrokStatus, remoteAccess, tailscaleStatus } from '$lib/utils/store.svelte';

	const live = (base: string | undefined) => (base ? `${base.replace(/\/$/, '')}/live` : '');
	let links = $derived([
		{
			name: 'Permanent link',
			url: live($remoteAccess?.tailscale),
			missing: !$tailscaleStatus?.installed
				? 'With Tailscale (free) you get an address that never changes'
				: $tailscaleStatus.off ? 'Tailscale is off, turn it on to get your address'
				: !$tailscaleStatus.authenticated ? 'Sign in to Tailscale to get your address' : 'Tailscale is ready, turn on its public link',
		},
		{
			name: 'Temporary link',
			url: live($remoteAccess?.ngrok),
			missing: !$ngrokStatus?.installed
				? 'With ngrok (free) you get an address that is gone when you stop it'
				: !$ngrokStatus?.authenticated ? 'Add your ngrok authtoken to get an address' : 'ngrok is ready, start it to get an address',
		},
	]);

	let copied = $state('');
	const copy = async (url: string) => {
		await copyText(url);
		copied = url;
		setTimeout(() => (copied = ''), 1500);
	};
	// In the app, links open in the system browser (window.open is blocked in Electron).
	const open = (url: string) => ($isElectron ? $electronEmitter.emit('OpenUrl', url) : window.open(url, '_blank'));
</script>

<div class="frame">
	{#each links as link (link.name)}
		<div class="row wrap">
			<span class="grow"><b>{link.name}</b>{#if link.url}<SecretUrl class="note" value={link.url} />{:else}<span class="note">{link.missing}</span>{/if}</span>
			{#if link.url}
				<button class="btn" onclick={() => open(link.url)}>Open</button>
				<button class="btn" onclick={() => copy(link.url)}>{copied === link.url ? 'Copied' : 'Copy'}</button>
			{:else if $isElectron}
				<a class="btn" href="/settings#remote-access">Set up</a>
			{:else}
				<span class="note">At the computer</span>
			{/if}
		</div>
	{/each}
</div>
{#if links.some((link) => link.url)}<p class="note">The same link opens your Froggi. Share it only with people you trust.</p>{/if}
