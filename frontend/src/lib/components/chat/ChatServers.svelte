<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	/** What /mcp shows: the MCP servers this chat can use, for every AI the same (electron/services/chat/servers.ts). */
	import { onMount } from 'svelte';
	import { Trash2 } from 'lucide-svelte';
	import type { ChatServer } from '$lib/models/types/chat';
	import { chatServers, electronEmitter } from '$lib/utils/store.svelte';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { watch } from '$lib/utils/watch.svelte';

	let adding = $state(false);
	let before = $state(0);
	let name = $state('');
	let place = $state('');
	let key = $state('');
	let problem = $state('');
	let removing: string | null = $state(null);

	onMount(() => $electronEmitter.emit('ChatServersRequest'));
	const waits = waitingRow();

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
	let servers = $derived($chatServers.servers);
	let signIn = $derived(servers.find((server) => server.state === 'sign-in'));
	let takesKey = $derived(/^(https?:\/\/|localhost|[\w-]+(\.[\w-]+)+\/)/i.test(place.trim()));

	watch(() => (signIn ? 1 : 0), waits.set);
	watch(() => $chatServers.problem, (now) => { if (now) problem = now; });
	watch(() => servers, () => { if (adding && servers.length > before) close(); });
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
				<button class="btn-quiet" onclick={() => $electronEmitter.emit('ChatServerRemove', server.id)}>Remove</button>
				<button class="btn-quiet" onclick={() => (removing = null)}>Keep</button>
			{:else}
				<label class="grow" for="server-{server.id}"><b>{server.name}</b><span class="note">{words(server)}</span>{#if server.problem}<span class="note problem">{server.problem}</span>{/if}</label>
				{#if server.state === 'sign-in'}<button class="btn" class:btn-main={yellow} onclick={() => $electronEmitter.emit('ChatServerSignIn', server.id)}>Sign in</button>
				{:else if server.state === 'failed'}<button class="btn-quiet" onclick={() => $electronEmitter.emit('ChatServersRequest')}>Try again</button>{/if}
				<button class="btn-quiet" title="Remove" aria-label="Remove {server.name}" onclick={() => (removing = server.id)}><Trash2 size={16} strokeWidth={1.75} /></button>
				<input id="server-{server.id}" type="checkbox" class="switch" checked={server.on} onchange={(e) => $electronEmitter.emit('ChatServerTick', server.id, e.currentTarget.checked)} />
			{/if}
		</li>
	{/each}
</ul>

{#if adding}
	<form onsubmit={prevent(add)}>
		<!-- data-secret: a command or its JSON can hold keys, so pictures an AI takes of this window leave them out. -->
		<textarea class="field" rows="2" placeholder="Address, command, or the JSON from its guide" aria-label="Address, command or JSON" data-secret spellcheck="false" bind:value={place} use:start></textarea>
		{#if takesKey}<input class="field" type="password" data-secret autocomplete="off" placeholder="Key, if it needs one" aria-label="Key" bind:value={key} />{/if}
		{#if !place.trim().startsWith('{')}<input class="field" placeholder="Name (optional)" aria-label="Name" bind:value={name} />{/if}
		{#if problem}<p class="note problem">{problem}</p>{/if}
		<div class="flex gap-2">
			<button class="btn btn-main" disabled={!place.trim()}>Add</button>
			<button class="btn" type="button" onclick={close}>Cancel</button>
		</div>
	</form>
{:else}
	<button class="btn" onclick={open}>Add a server</button>
	{#if servers.length}<p class="note">You are asked first when a step changes or sends something.</p>{/if}
{/if}

<style>
	label { overflow-wrap: anywhere; cursor: pointer; }
	.problem { display: block; color: var(--danger-color); }
	form { display: flex; flex-direction: column; gap: 0.5rem; width: 100%; }
	textarea { max-height: 9rem; resize: none; field-sizing: content; font-family: ui-monospace, Menlo, Consolas, monospace; }
</style>
