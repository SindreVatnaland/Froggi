<script lang="ts">
	/** What the picked AI needs before it can answer: the plan it takes, then the one next step. */
	import { Check, Copy } from 'lucide-svelte';
	import { CHAT_AIS, type ChatStatus } from '$lib/models/types/chat';
	import { copyText } from '$lib/utils/copyText';
	import { prevent } from '$lib/utils/prevent';
	import { electronEmitter } from '$lib/utils/store.svelte';
	import ChatProviders from './ChatProviders.svelte';

	let { status, turnOn, saveKey, openPage }: { status: ChatStatus; turnOn: () => void; saveKey: (key: string) => void; openPage: (page?: string) => void } = $props();
	let ai = $derived(CHAT_AIS[status.ai]);
	let old = $derived(status.setup === 'unsupported');
	let tooOld = $derived(ai.program === 'OpenCode' ? 'The chat works with OpenCode 2 (2.5 or newer) and OpenCode 1.' : `The ${ai.program} on this computer is too old for the chat.`);
	let key = $state('');
	let copied = $state(false);

	const copy = async (command: string) => {
		await copyText(command);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	};
</script>

{#if status.setup === 'mcp-off'}
	<p class="font-bold">Let {ai.name} into Froggi</p>
	<p>It can look at your overlays, flows, stats and Froggi's window, and change things when you ask.</p>
	<button class="btn btn-main" onclick={turnOn}>Turn on</button>
{:else}
	<p class="font-bold">Connect {ai.name}</p>
	<p>{ai.needs}</p>
	{#if status.setup === 'not-installed' || old}
		<p>{old ? tooOld : ai.name === ai.program ? 'It has to be on this computer.' : `It answers through ${ai.program} on this computer.`}</p>
		{#if status.install}
			{@const { command, running, problem } = status.install}
			<button class="btn btn-main" disabled={running} onclick={() => $electronEmitter.emit('ChatInstall')}>{running ? 'Installing' : old ? 'Update' : 'Install'} {ai.program}</button>
			{#if problem}<p class="wrong">That didn't work: {problem}</p>{/if}
			<p class="note">Or run this in {command.startsWith('irm') ? 'PowerShell' : 'a terminal'}:</p>
			<div class="command">
				<code>{command}</code>
				<button class="btn btn-icon border-transparent" title="Copy" aria-label="Copy the command" onclick={() => copy(command)}>{#if copied}<Check size={15} strokeWidth={1.75} />{:else}<Copy size={15} strokeWidth={1.75} />{/if}</button>
			</div>
			<button class="btn-quiet" onclick={() => openPage(ai.installPage)}>Download page</button>
		{:else}
			<button class="btn btn-main" onclick={() => openPage(ai.installPage)}>Get {ai.program}</button>
		{/if}
	{:else if status.setup === 'not-running'}
		<p>In LM Studio, open <b>Developer</b> and start the server. In its <b>Server Settings</b>, turn on <b>Allow per-request MCPs</b>.</p>
		<button class="btn btn-main" onclick={() => openPage(ai.installPage)}>Get LM Studio</button>
	{:else if status.setup === 'no-model'}
		{#if status.ai === 'opencode'}
			<ChatProviders {status} {openPage} />
		{:else}
			<p>Download a model with tool use in LM Studio. The bigger it is, the better it builds.</p>
		{/if}
	{:else}
		{#if ai.program !== ai.name}
			{#if status.signingIn}
				<p>Finish in your browser.{status.signInPage ? ' Nothing opened?' : ''}</p>
				{#if status.signInPage}<button class="btn" onclick={() => openPage(status.signInPage ?? '')}>Open the page</button>{/if}
				<button class="btn" onclick={() => $electronEmitter.emit('ChatSignIn', false)}>Cancel</button>
			{:else}
				<button class="btn btn-main" onclick={() => $electronEmitter.emit('ChatSignIn')}>{status.ai === 'chatgpt' ? 'Sign in with ChatGPT' : `Sign in to ${ai.program}`}</button>
			{/if}
			<p class="note">With your own account. Froggi never sees your login.</p>
			<p class="note">Or use an API key:</p>
		{/if}
		<form class="flex w-full gap-2" onsubmit={prevent(() => saveKey(key))}>
			<input class="field flex-1" type="password" autocomplete="off" placeholder="API key" aria-label="API key" bind:value={key} />
			<button class="btn" disabled={!key.trim()}>Save</button>
		</form>
		{#if ai.keyPage}<button class="btn-quiet" onclick={() => openPage(ai.keyPage)}>Get an API key</button>{/if}
	{/if}
	{#if ai.elsewhere}<a class="btn-quiet" href="/settings?connect={ai.elsewhere.app}#connect-ai-app">{ai.elsewhere.text}</a>{/if}
{/if}

<style>
	.command { display: flex; align-items: center; gap: 0.25rem; width: 100%; padding-left: 0.6rem; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.command .btn { background: none; }
	.command code { flex: 1; min-width: 0; padding-block: 0.35rem; font-size: 0.75rem; overflow-wrap: anywhere; }
	.wrong { color: var(--danger-ink); overflow-wrap: anywhere; }
</style>
