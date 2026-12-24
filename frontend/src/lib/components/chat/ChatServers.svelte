<script lang="ts">
	/** What /mcp shows: the MCP servers this chat can use, for every AI the same (electron/services/chat/servers.ts). */
	import { onMount } from 'svelte';
	import { Trash2 } from 'lucide-svelte';
	import type { ChatServer } from '$lib/models/types/chat';
	import { chatServers, electronEmitter } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';

	let adding = false;
	let before = 0;
	let name = '';
	let place = '';
	let key = '';
	let problem = '';
	let removing: string | null = null;

	onMount(() => $electronEmitter.emit('ChatServersRequest'));
	$: servers = $chatServers.servers;
	const waits = waitingRow();
	$: signIn = servers.find((server) => server.state === 'sign-in');
	$: waits.set(signIn ? 1 : 0);
	$: if ($chatServers.problem) problem = $chatServers.problem;
	$: if (adding && servers.length > before) close();
	$: takesKey = /^(https?:\/\/|localhost|[\w-]+(\.[\w-]+)+\/)/i.test(place.trim());

	const open = () => {
		before = servers.length;
		problem = '';
		adding = true;
	};
	function close() {
		adding = false;
		name = place = key = problem = '';
	}
	const add = () => {
		problem = '';
		$electronEmitter.emit('ChatServerAdd', name, place, takesKey ? key : '');
	};
	const words = ({ where, state, tools }: ChatServer) =>
		({ off: where, connecting: 'Connecting', ready: `${where}, ${tools} ${tools === 1 ? 'tool' : 'tools'}`, 'sign-in': where, 'signing-in': 'Finish in your browser', failed: where })[state];
	const start = (element: HTMLElement) => element.focus();
</script>

<ul class="frame w-full">
	<li class="row">
		<label class="grow" for="server-froggi"><b>Froggi</b><span class="note">Always on</span></label>
		<input id="server-froggi" type="checkbox" class="switch" checked disabled />
	</li>
	{#each servers as server (server.id)}
		{@const yellow = $waits && server === signIn}
		<li class="row" class:row-waits={yellow}>
			{#if removing === server.id}
				<span class="grow">Remove {server.name}?</span>
				<button class="btn-quiet" on:click={() => $electronEmitter.emit('ChatServerRemove', server.id)}>Remove</button>
				<button class="btn-quiet" on:click={() => (removing = null)}>Keep</button>
			{:else}
				<label class="grow" for="server-{server.id}"><b>{server.name}</b><span class="note">{words(server)}</span>{#if server.problem}<span class="note problem">{server.problem}</span>{/if}</label>
				{#if server.state === 'sign-in'}<button class="btn" class:btn-main={yellow} on:click={() => $electronEmitter.emit('ChatServerSignIn', server.id)}>Sign in</button>
				{:else if server.state === 'failed'}<button class="btn-quiet" on:click={() => $electronEmitter.emit('ChatServersRequest')}>Try again</button>{/if}
				<button class="btn-quiet" title="Remove" aria-label="Remove {server.name}" on:click={() => (removing = server.id)}><Trash2 size={16} strokeWidth={1.75} /></button>
				<input id="server-{server.id}" type="checkbox" class="switch" checked={server.on} on:change={(e) => $electronEmitter.emit('ChatServerTick', server.id, e.currentTarget.checked)} />
			{/if}
		</li>
	{/each}
</ul>

{#if adding}
	<form on:submit|preventDefault={add}>
		<!-- data-secret: a command or its JSON can hold keys, so pictures an AI takes of this window leave them out. -->
		<textarea class="field" rows="2" placeholder="Address, command, or the JSON from its guide" aria-label="Address, command or JSON" data-secret spellcheck="false" bind:value={place} use:start />
		{#if takesKey}<input class="field" type="password" data-secret autocomplete="off" placeholder="Key, if it needs one" aria-label="Key" bind:value={key} />{/if}
		{#if !place.trim().startsWith('{')}<input class="field" placeholder="Name (optional)" aria-label="Name" bind:value={name} />{/if}
		{#if problem}<p class="note problem">{problem}</p>{/if}
		<div class="flex gap-2">
			<button class="btn btn-main" disabled={!place.trim()}>Add</button>
			<button class="btn" type="button" on:click={close}>Cancel</button>
		</div>
	</form>
{:else}
	<button class="btn" on:click={open}>Add a server</button>
	{#if servers.length}<p class="note">You are asked first when a step changes or sends something.</p>{/if}
{/if}

<style>
	label { overflow-wrap: anywhere; cursor: pointer; }
	.problem { display: block; color: var(--danger-color); }
	form { display: flex; flex-direction: column; gap: 0.5rem; width: 100%; }
	textarea { max-height: 9rem; resize: none; field-sizing: content; font-family: ui-monospace, Menlo, Consolas, monospace; }
</style>
