<script lang="ts">
	/**
	 * Settings → AI assistant: connect an AI app (each gets its own token, made by Froggi's main process and handed to
	 * the app or the clipboard; this window never sees it) and the list of connected apps with Revoke.
	 */
	import { onDestroy, onMount } from 'svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { MCP_APP_LABELS, type McpApp, type McpConnection } from '$lib/models/types/mcp';
	import { electronEmitter, localEmitter, mcpConnections } from '$lib/utils/store.svelte';
	import { page } from '$lib/utils/pageStore';
	import { watch } from '$lib/utils/watch.svelte';

	const apps: { value: McpApp; hint: string; action: string }[] = [
		{ value: 'claude-desktop', hint: 'Also with a free Claude account', action: 'Add to Claude Desktop' },
		{ value: 'claude-code', hint: 'Run it in a terminal, then /mcp in Claude Code', action: 'Copy command' },
		{ value: 'opencode', hint: 'Run it in a terminal, then start opencode', action: 'Copy command' },
		{ value: 'cursor', hint: '', action: 'Add to Cursor' },
		{ value: 'vscode', hint: 'For Copilot in agent mode', action: 'Add to VS Code' },
		{ value: 'other', hint: 'For any app that supports MCP', action: 'Copy config' },
		{ value: 'link', hint: 'The address with its token', action: 'Copy link' },
	];
	let app: McpApp = $state('claude-desktop');
	/** The chat sent the person here for this app (ChatSetup.svelte). */
	let asked = $derived($page.url.searchParams.get('connect'));
	watch(() => asked, (now) => {
		app = apps.find((a) => a.value === now)?.value ?? app;
	});
	let selected = $derived(apps.find((a) => a.value === app) ?? apps[0]);

	let copied = $state(false);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined; // the label belongs to the app it was copied for
	const onCopied = (target: McpApp) => {
		if (target === 'tailscale') return;
		copied = true;
		clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copied = false), 2500);
	};

	// "5 min ago" keeps up while the page is open.
	let now = $state(Date.now());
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
	let rows = $derived([...$mcpConnections].sort((a, b) => (b.lastUsedAt ?? b.createdAt).localeCompare(a.lastUsedAt ?? a.createdAt)));

	let revoking: McpConnection | undefined = $state();
	let confirmOpen = $state(false);
	const askRevoke = (connection: McpConnection) => {
		revoking = connection;
		confirmOpen = true;
	};
	const revoke = () => {
		if (revoking) $electronEmitter.emit('McpConnectionRevoke', revoking.id);
	};

	watch(() => app, () => {
		copied = false;
	});
</script>

<div class="row wrap" class:asked={asked === app} id="connect-ai-app">
	<span class="grow"><b>Connect an AI app</b>{#if selected.hint}<span class="note">{selected.hint}</span>{/if}</span>
	<select class="field" aria-label="AI app" bind:value={app}>
		{#each apps as a}
			<option value={a.value}>{MCP_APP_LABELS[a.value]}</option>
		{/each}
	</select>
	<button class="btn" onclick={() => $electronEmitter.emit('McpConnect', app)}>{copied ? 'Copied' : selected.action}</button>
</div>
{#if !rows.length}<p class="row note">No app is connected. Add one from before beta.99 again.</p>{/if}
{#each rows as connection (connection.id)}
	<div class="row app">
		<span class="grow">
			<b>{MCP_APP_LABELS[connection.app]}{#if connection.client}{' '}<span class="note">{connection.client}</span>{/if}</b>
			<span class="note">Added {ago(connection.createdAt, now)}, {connection.lastUsedAt ? `last used ${ago(connection.lastUsedAt, now)}` : 'not used yet'}</span>
		</span>
		<button class="btn-quiet" onclick={() => askRevoke(connection)}>Revoke</button>
	</div>
{/each}

<ConfirmModal bind:open={confirmOpen} onconfirm={revoke}>
	Revoke {revoking ? MCP_APP_LABELS[revoking.app] : 'this app'}? It can't reach Froggi until you add it again.
</ConfirmModal>

<style>
	.app { padding-left: 1.75rem; }
	.asked { scroll-margin-top: 6rem; border-left: 0.25rem solid var(--accent-color); background: var(--tint-color); }
	b .note { font-weight: 400; }
</style>
