<script lang="ts">
	// "Another app calls": its address, which Froggi makes as soon as the card is there (it is not a part of the flow), and what such a call brings.
	import { onMount } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';
	import LinkKind from '$lib/components/LinkKind.svelte';
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import { page } from '$lib/utils/pageStore';
	import { electronEmitter, flowAddresses, flowDrafts, flows, isElectron, localEmitter, urls } from '$lib/utils/store.svelte';
	import { publicLink } from '$lib/utils/publicLink';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import WaitForCall from './WaitForCall.svelte';
	import { copyText } from '$lib/utils/copyText';
	import { SENT_EXAMPLE } from '$lib/utils/appCall';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import type { FlowNode } from '$lib/models/types/flow';

	interface Props {
		node: FlowNode;
		onchange: () => void;
	}

	let { node, onchange }: Props = $props();

	type From = 'here' | 'network' | 'anywhere';
	const FROM: [From, string][] = [['here', 'This computer'], ['network', 'This network'], ['anywhere', 'Anywhere']];
	let from = $state<From>('here');
	let asking = $state(false);

	let id = $derived($page.params.id!);
	let token = $derived($flowAddresses[`${id}/${node.id}`]);
	let base = $derived({ here: $urls?.localResource, network: $urls?.externalResource, anywhere: $publicLink.url }[from]);
	let url = $derived(token && base ? `${base.replace(/\/$/, '')}/in/${token}` : '');
	let saved = $derived($flows.find((f) => f.id === id));
	let draft = $derived($flowDrafts?.[id]?.flow);
	let isSaved = $derived(!!saved?.nodes.some((n) => n.id === node.id));
	let runs = $derived(isSaved && !!saved?.enabled);
	let isOn = $derived((draft ?? saved)?.enabled);
	/** Why a call starts nothing yet. */
	let waitsFor = $derived(runs ? '' : [(!isSaved || isOn) && 'saved', !isOn && 'on'].filter(Boolean).join(' and '));

	const renew = () => {
		$electronEmitter.emit('FlowNewAddress', id, node.id);
		asking = false;
	};

	/** "Try it": Froggi calls the address itself, over the link that is picked. */
	let tried: { url: string; sent?: string; runs?: boolean; problem?: string } | undefined = $state.raw();
	let trying = $state(false);
	const tryIt = () => {
		const sent = ((node.data as { example?: string }).example ?? SENT_EXAMPLE).trim();
		trying = true;
		tried = { url, sent };
		$electronEmitter.emit('FlowCallTry', id, node.id, from === 'anywhere' ? ($publicLink.kind === 'temporary' ? 'ngrok' : 'tailscale') : from, sent);
	};
	onMount(() => {
		const emitter = $localEmitter;
		const show: MessageEvents['FlowCallTried'] = ({ card, ...how }) => {
			if (!trying || card !== node.id) return;
			trying = false;
			tried = { ...tried!, ...how };
		};
		emitter.on('FlowCallTried', show);
		return () => emitter.off('FlowCallTried', show);
	});

	// The address is a key: the AI hears that it is on the card, never what it is.
	const APPS: [string, string][] = [['Stream Deck', 'a Stream Deck'], ['Twitch bot', 'a command of my Twitch bot'], ['Smart home', 'my smart home'], ['My phone', 'my phone']];
	const ask = (app: string) => askChat(`How do I start my flow "${(draft ?? saved)?.name ?? 'New flow'}" from ${app}? The address to call is on its "Another app" card.`);
</script>

{#if !token}
	<p class="note">Making its address</p>
{:else}
	<p class="note">{waitsFor ? `Opening its address starts the flow, once it is ${waitsFor}.` : 'Opening its address starts the flow.'}</p>
	<p class="note">The other app is on</p>
	<div class="choices">
		{#each FROM as [value, label] (value)}<button class="choice" aria-pressed={from === value} onclick={() => (from = value)}>{label}</button>{/each}
	</div>
	{#if from === 'anywhere'}<LinkKind />{/if}
	{#if url}
		<!-- Another one is hidden again: the public link must not show because the one of this computer did. -->
		<div class="address">{#key url}<SecretUrl always hidden="••••••••••••" class="grow" value={url} />{/key}</div>
		{#if from === 'anywhere'}<p class="note">{$publicLink.kind === 'permanent' ? 'Tailscale, always the same address' : 'ngrok, a new address each time'}</p>{/if}
		<div class="buttons">
			<button class="btn" onclick={() => copyText(url).then(() => notifications.success('Copied', 2000))}>Copy</button>
			<button class="btn" disabled={trying} onclick={tryIt}>{trying ? 'Calling' : 'Try it'}</button>
			{#if runs}<span class="note">This starts the flow</span>{/if}
		</div>
		{#if tried && !trying && tried.url === url}
			{#if tried.problem}
				<p class="said" role="status"><span class="dot dot-danger"></span>{tried.problem}</p>
			{:else}
				<p class="said good" role="status"><span class="dot dot-ok"></span>{tried.runs ? 'It arrived, and the flow started' : 'It arrived'}</p>
				{#if tried.sent}<pre>{tried.sent}</pre>{/if}
				{#if !tried.runs}<p class="note">Nothing ran: the flow {isSaved && !isOn ? 'is off' : "isn't saved yet"}.</p>{/if}
			{/if}
		{/if}
	{:else}
		<p class="note">With Tailscale or ngrok, both are free. {#if $isElectron}<a class="underline" href="/settings#remote-access">Set up</a>{:else}Set one up at the computer.{/if}</p>
	{/if}
	{#if $isElectron}
		<p class="note">How do I use it?</p>
		<div class="buttons">
			{#each APPS as [name, app] (name)}<button class="btn inline-flex items-center gap-1" onclick={() => ask(app)}><ChatIcon size={16} /> {name}</button>{/each}
		</div>
	{/if}
	<details>
		<summary class="fold"><ChevronRight size={14} />What it sends</summary>
		<div class="sends"><WaitForCall {node} {onchange} /></div>
	</details>
	{#if asking}
		<p class="note">The old address stops working.</p>
		<div class="buttons">
			<button class="btn" onclick={() => (asking = false)}>Cancel</button>
			<button class="btn btn-main" onclick={renew}>Make a new one</button>
		</div>
	{:else}
		<button class="btn-quiet self-start" onclick={() => (asking = true)}>New address</button>
	{/if}
{/if}

<style>
	.address { min-width: 0; padding: 0.35rem 0.625rem; border: 1px solid var(--line-color); border-radius: 0.25rem; overflow-wrap: anywhere; }
	.buttons { display: flex; flex-wrap: wrap; align-items: center; gap: 0.5rem; }
	.said { display: flex; align-items: baseline; gap: 0.5rem; font-weight: 600; }
	.good { color: var(--success-ink); }
	pre { max-height: 10rem; overflow: auto; padding: 0.35rem 0.5rem; border-radius: 0.25rem; background: var(--tint-color); font-size: 0.75rem; white-space: pre-wrap; overflow-wrap: anywhere; }
	.sends { display: grid; grid-template-columns: minmax(0, 1fr); gap: 0.6rem; margin-top: 0.5rem; } /* a long word that came doesn't make it wider */
</style>
