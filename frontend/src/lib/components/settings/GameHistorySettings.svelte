<script lang="ts">
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { electronEmitter, historyStatus } from '$lib/utils/store.svelte';
	import { onMount } from 'svelte';

	onMount(() => $electronEmitter.emit('HistoryStatusRequest'));

	let status = $derived($historyStatus);
	let importing = $derived(status?.state === 'importing' || status?.state === 'paused');
	const fmt = (n: number) => n.toLocaleString();
	// ~0.5 s per replay (slippi-js reads the whole game for its stats).
	const minutesLeft = (n: number) => (n > 120 ? `, about ${Math.ceil((n * 0.5) / 60)} min` : '');
</script>

<!-- Game history: every replay imported into history.sqlite, so the AI can answer questions about your play and flows can show your stats. -->
<h2 class="heading" id="game-history">Game history</h2>
<div class="frame">
	<div class="row">
		<span class="grow">
			<b>{fmt(status?.games ?? 0)} games</b>
			<span class="note">
				{#if !status?.replayRoot}
					No replay folder. Set it in the Slippi Launcher's settings.
				{:else if status?.state === 'scanning'}
					Looking through the replay folder…
				{:else if status?.state === 'paused'}
					Paused while a game is running, {fmt(status.done)} of {fmt(status.total)}
				{:else if importing && status}
					Importing {fmt(status.done)} of {fmt(status.total)}{minutesLeft(status.total - status.done)}
				{:else if status?.state === 'error'}
					{status.error ?? 'The import stopped with an error.'}
				{:else if status?.pending}
					{fmt(status.pending)} replays to import{minutesLeft(status.pending)}
				{:else if status?.pending === 0}
					Up to date{status.failed ? `. ${fmt(status.failed)} replays could not be read` : ''}
				{:else}
					Counting replays…
				{/if}
			</span>
			{#if importing && status && status.total > 0}<progress max={status.total} value={status.done}></progress>{/if}
		</span>
		{#if importing}
			<button class="btn" onclick={() => $electronEmitter.emit('HistoryImportCancel')}>Stop</button>
		{:else}
			<button
				class="btn"
				disabled={!status?.replayRoot || status?.state === 'scanning' || status?.pending === 0}
				onclick={() => $electronEmitter.emit('HistoryImportStart')}
			>
				{status?.done && status.pending ? 'Resume import' : 'Import replays'}
			</button>
		{/if}
	</div>
	{#if status?.games}
		<div class="row">
			<span class="grow"><b>Your stats</b><span class="note">{status.me ? `Games as ${status.me}` : 'Sign in to Slippi, so Froggi knows which player you are'}</span></span>
			<button class="btn inline-flex items-center gap-1" onclick={() => askChat('Which character do I struggle against?')}><ChatIcon size={16} /> Ask</button>
		</div>
	{/if}
	<label class="row">
		<span class="grow"><b>Add new replays by itself</b><span class="note">When Froggi starts, and after each game</span></span>
		<input
			type="checkbox"
			class="switch"
			checked={status?.importOnGameEnd !== false}
			onchange={() => $electronEmitter.emit('HistoryImportOnGameEnd', status?.importOnGameEnd === false)}
		/>
	</label>
</div>

<style>
	progress { display: block; width: 100%; height: 0.375rem; margin-top: 0.5rem; appearance: none; }
	progress::-webkit-progress-bar { border-radius: 0.25rem; background: var(--line-color); }
	progress::-webkit-progress-value { border-radius: 0.25rem; background: var(--secondary-color); transition: width 0.25s linear; }
</style>
