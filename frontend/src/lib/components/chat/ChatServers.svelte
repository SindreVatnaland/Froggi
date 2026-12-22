<script lang="ts">
	/** What /mcp shows: the MCP servers this chat can use, for every AI the same (electron/services/chat/servers.ts). */
	import { onMount } from 'svelte';
	import { Trash2 } from 'lucide-svelte';
	import type { ChatServer } from '$lib/models/types/chat';
	import { chatServers, electronEmitter } from '$lib/utils/store.svelte';

	let adding = false;
	let before = 0;
	let name = '';
	let place = '';
	let key = '';
	let problem = '';
	let removing: string | null = null;

	onMount(() => $electronEmitter.emit('ChatServersRequest'));
	$: servers = $chatServers.servers;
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

<ul>
	<li>
		<label><input type="checkbox" checked disabled /><span class="name">Froggi<small>Always on</small></span></label>
	</li>
	{#each servers as server (server.id)}
		<li>
			{#if removing === server.id}
				<span class="name">Remove {server.name}?</span>
				<button class="link" on:click={() => $electronEmitter.emit('ChatServerRemove', server.id)}>Remove</button>
				<button class="link" on:click={() => (removing = null)}>Keep</button>
			{:else}
				<label>
					<input type="checkbox" checked={server.on} on:change={(e) => $electronEmitter.emit('ChatServerTick', server.id, e.currentTarget.checked)} />
					<span class="name">{server.name}<small>{words(server)}</small>{#if server.problem}<small class="problem">{server.problem}</small>{/if}</span>
				</label>
				{#if server.state === 'sign-in'}<button class="btn action" on:click={() => $electronEmitter.emit('ChatServerSignIn', server.id)}>Sign in</button>
				{:else if server.state === 'failed'}<button class="link" on:click={() => $electronEmitter.emit('ChatServersRequest')}>Try again</button>{/if}
				<button class="icon" title="Remove" aria-label="Remove {server.name}" on:click={() => (removing = server.id)}><Trash2 size={14} strokeWidth={1.75} /></button>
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
		{#if problem}<p class="problem">{problem}</p>{/if}
		<div class="buttons">
			<button class="btn action" disabled={!place.trim()}>Add</button>
			<button class="link" type="button" on:click={close}>Cancel</button>
		</div>
	</form>
{:else}
	<button class="btn action" on:click={open}>Add a server</button>
	{#if servers.length}<p class="hint">You are asked first when a step changes or sends something.</p>{/if}
{/if}

<style>
	ul { width: 100%; }
	li { display: flex; align-items: center; gap: 0.6rem; min-height: 2.6rem; }
	label { display: flex; flex: 1; align-items: center; gap: 0.65rem; min-width: 0; cursor: pointer; }
	input[type='checkbox'] { width: 0.9rem; height: 0.9rem; flex-shrink: 0; cursor: inherit; }
	input:disabled { opacity: 0.5; cursor: default; }
	.name { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	small { display: block; font-size: 0.72rem; opacity: 0.6; }
	.problem { color: var(--danger-color); opacity: 1; font-size: 0.75rem; }
	form { display: flex; flex-direction: column; gap: 0.45rem; width: 100%; }
	.field { width: 100%; padding: 0.4rem 0.6rem; font-size: 0.8rem; border: 1px solid var(--line); border-radius: 0.4rem; background: transparent; outline: none; }
	.field:focus { border-color: var(--secondary-color); }
	textarea { max-height: 9rem; resize: none; field-sizing: content; font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 0.75rem; }
	.buttons { display: flex; align-items: center; gap: 0.9rem; }
	.hint { font-size: 0.75rem; opacity: 0.6; }
</style>
