<script lang="ts">
	/**
	 * Settings → AI Assistant: connect an AI app (each gets its own token, made by Froggi's main process and handed to
	 * the app or the clipboard; this window never sees it) and the list of connected apps with Revoke.
	 */
	import { onDestroy, onMount } from 'svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { MCP_APP_LABELS, type McpApp, type McpConnection } from '$lib/models/types/mcp';
	import { electronEmitter, localEmitter, mcpConnections } from '$lib/utils/store.svelte';

	const apps: { value: McpApp; hint: string; action: string }[] = [
		{ value: 'claude-desktop', hint: 'Opens Claude Desktop to install the Froggi extension', action: 'Add to Claude Desktop' },
		{ value: 'claude-code', hint: 'Copies a command. Run it in a terminal, then /mcp in Claude Code', action: 'Copy command' },
		{ value: 'cursor', hint: 'Opens Cursor and asks to add Froggi', action: 'Add to Cursor' },
		{ value: 'vscode', hint: 'Opens VS Code and asks to add Froggi (Copilot agent mode)', action: 'Add to VS Code' },
		{ value: 'other', hint: 'Copies a config for any app that supports MCP', action: 'Copy config' },
		{ value: 'link', hint: 'Copies just the address, with its token', action: 'Copy link' },
	];
	let app: McpApp = 'claude-desktop';
	$: selected = apps.find((a) => a.value === app) ?? apps[0];

	let copied = false;
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;
	$: app, (copied = false); // the label belongs to the app it was copied for
	const onCopied = (target: McpApp) => {
		if (target === 'tailscale') return;
		copied = true;
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copied = false), 2500);
	};

	// "5 min ago" keeps up while the page is open.
	let now = Date.now();
	let clock: ReturnType<typeof setInterval> | undefined;

	onMount(() => {
		$electronEmitter.emit('McpConnectionsRequest');
		$localEmitter.on('McpConnectCopied', onCopied);
		clock = setInterval(() => (now = Date.now()), 30_000);
	});
	onDestroy(() => {
		$localEmitter.off('McpConnectCopied', onCopied);
		clearInterval(clock);
		clearTimeout(copiedTimer);
	});

	const ago = (iso: string, at: number) => {
		const minutes = Math.floor((at - Date.parse(iso)) / 60_000);
		if (minutes < 2) return 'just now';
		if (minutes < 60) return `${minutes} min ago`;
		if (minutes < 60 * 24) return `${Math.floor(minutes / 60)} h ago`;
		return new Date(iso).toLocaleDateString();
	};
	$: rows = [...$mcpConnections].sort((a, b) => (b.lastUsedAt ?? b.createdAt).localeCompare(a.lastUsedAt ?? a.createdAt));

	let revoking: McpConnection | undefined;
	let confirmOpen = false;
	const askRevoke = (connection: McpConnection) => {
		revoking = connection;
		confirmOpen = true;
	};
	const revoke = () => {
		if (revoking) $electronEmitter.emit('McpConnectionRevoke', revoking.id);
	};
</script>

<div class="flex items-center justify-between gap-4 mt-1">
	<div class="min-w-0">
		<span class="text-sm text-secondary-color">Connect an AI app</span>
		<p class="text-xs opacity-40 mt-0.5">{selected.hint}</p>
	</div>
	<div class="flex items-center gap-2 shrink-0">
		<select class="h-7 px-2 text-xs rounded background-primary-color border-secondary text-secondary-color" aria-label="AI app" bind:value={app}>
			{#each apps as a}
				<option value={a.value}>{MCP_APP_LABELS[a.value]}</option>
			{/each}
		</select>
		<button class="btn text-xs h-7 px-3 border-secondary rounded" on:click={() => $electronEmitter.emit('McpConnect', app)}>
			{copied ? 'Copied!' : selected.action}
		</button>
	</div>
</div>

<div class="mt-1">
	<span class="text-sm text-secondary-color">Connected apps</span>
	<p class="text-xs opacity-40 mt-0.5">
		{rows.length ? 'Each app has its own access. Revoke one and it is locked out right away.' : 'None yet. Apps connected before this version need to be added again.'}
	</p>
	{#each rows as connection (connection.id)}
		<div class="connection border-secondary">
			<div class="min-w-0">
				<p class="connection-name">
					{MCP_APP_LABELS[connection.app]}{#if connection.client}<span class="connection-client">{connection.client}</span>{/if}
				</p>
				<p class="connection-when">
					Added {ago(connection.createdAt, now)} · {connection.lastUsedAt ? `last used ${ago(connection.lastUsedAt, now)}` : 'not used yet'}
				</p>
			</div>
			<button class="btn text-xs h-7 px-3 border-secondary rounded shrink-0" on:click={() => askRevoke(connection)}>Revoke</button>
		</div>
	{/each}
</div>

<ConfirmModal bind:open={confirmOpen} on:confirm={revoke}>
	Revoke {revoking ? MCP_APP_LABELS[revoking.app] : 'this app'}? It can't reach Froggi until you add it again.
</ConfirmModal>

<style>
	.connection {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-top: 0.5rem;
		padding: 0.5rem 0.75rem;
		border-radius: 0.375rem;
	}
	.connection-name { font-size: 0.8rem; font-weight: 500; }
	.connection-client { margin-left: 0.5rem; font-size: 0.7rem; font-weight: 400; opacity: 0.5; }
	.connection-when { font-size: 0.7rem; opacity: 0.45; }
</style>
