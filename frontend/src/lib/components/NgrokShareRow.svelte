<script lang="ts">
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { electronEmitter } from '$lib/utils/store.svelte';

	export let shareUrl: string = '';
	export let label: string = 'Share with opponent';
	export let copyLabel: string = 'Copy URL';
	/** The address comes from ngrok: ↻ restarts it. False when it comes from Tailscale. */
	export let ngrok = true;
	/** Opens the setup popup from the empty state (Minigames). */
	export let onSetup: (() => void) | undefined = undefined;

	let copied = false;

	async function copyUrl() {
		await navigator.clipboard.writeText(shareUrl);
		copied = true;
		setTimeout(() => { copied = false; }, 1500);
	}
</script>

<div class="share-row border-secondary">
	<div class="share-info">
		<span class="share-label">{label}</span>
		{#if shareUrl}
			<SecretUrl class="share-url" value={shareUrl} />
		{:else}
			<span class="share-empty">{onSetup ? 'Your code shows up here once hosting is set up' : 'No ngrok URL — start ngrok in Settings → Remote Access'}</span>
		{/if}
	</div>
	<div class="share-actions">
		{#if ngrok}
			<button class="btn text-sm h-9 px-4 border-secondary rounded" title="Restart ngrok" on:click={() => $electronEmitter.emit('NgrokRestart')}>↻</button>
		{/if}
		{#if !shareUrl && onSetup}
			<button class="btn text-sm h-9 px-4 border-secondary rounded" on:click={onSetup}>Set up</button>
		{/if}
		{#if shareUrl}
			<button class="btn text-sm h-9 px-4 border-secondary rounded" on:click={copyUrl}>
				{copied ? 'Copied!' : copyLabel}
			</button>
		{/if}
	</div>
</div>

<style>
	.share-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 1.1rem;
		border-radius: 0.375rem;
		flex-wrap: wrap;
	}

	.share-info {
		display: flex;
		flex-direction: column;
		gap: 0.15rem;
		min-width: 0;
		flex: 1;
	}

	.share-label {
		font-size: 0.7rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		opacity: 0.45;
		white-space: nowrap;
	}

	.share-url {
		font-size: 0.75rem;
		opacity: 0.6;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.share-empty {
		font-size: 0.75rem;
		opacity: 0.4;
	}

	.share-actions {
		display: flex;
		gap: 0.5rem;
		flex-shrink: 0;
	}
</style>
