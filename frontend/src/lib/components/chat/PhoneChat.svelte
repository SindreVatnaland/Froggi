<script lang="ts" context="module">
	/** What was typed and isn't in the chat yet, for when they come back from another page. */
	let draft = '';
	/** What was sent last, and how long the chat was then. */
	let sent: { words: string; at: number } | null = null;
</script>

<script lang="ts">
	/**
	 * The chat on a phone that may use it: its own conversation, with the AIs that are set up at the computer. Only words, no
	 * settings, no earlier chats. Electron holds the conversation and checks every message (electron/services/chat/phoneChats.ts).
	 */
	import { afterUpdate, beforeUpdate, onMount, tick } from 'svelte';
	import { ChevronDown, SquarePen } from 'lucide-svelte';
	import ChatText from './ChatText.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import OverlayPreviewScaled from '$lib/components/obs/overlays/preview/OverlayPreviewScaled.svelte';
	import { CHAT_AIS, type ChatAi } from '$lib/models/types/chat';
	import { groupSteps, stepsWords } from '$lib/utils/chatText';
	import { chatMessages, chatPhone, electronEmitter, isConnected, overlays } from '$lib/utils/store.svelte';

	const EXAMPLES = ['Who won the last game?', 'Is OBS connected?', 'What can you do from here?'];

	$: ais = $chatPhone?.ais;
	$: ai = $chatPhone?.ai;
	$: busy = !!$chatPhone?.busy;

	// All that was said so far, also after the connection was gone.
	$: if ($isConnected) $electronEmitter.emit('ChatRequest');
	// An AI that is set up or started meanwhile shows up by itself.
	onMount(() => {
		const waiting = setInterval(() => $isConnected && !ai && $electronEmitter.emit('ChatRequest'), 10_000);
		return () => {
			clearInterval(waiting);
			draft = text;
		};
	});

	let text = draft;
	let input: HTMLTextAreaElement;
	let list: HTMLElement;

	// Follow the answer, unless the person scrolled up to read.
	let follow = true;
	const atEnd = () => !list || list.scrollHeight - list.scrollTop - list.clientHeight < 80;
	const toEnd = () => follow && list?.scrollTo(0, list.scrollHeight);
	beforeUpdate(() => (follow = atEnd()));
	afterUpdate(toEnd);
	let wasAtEnd = true;

	/** As tall as its text: phones don't know `field-sizing` yet. */
	const grow = () => {
		if (!input) return;
		input.style.height = 'auto';
		input.style.height = `${input.scrollHeight}px`;
		toEnd(); // the messages have less room now
	};
	/** The phone was turned: the field gets another height, and who was at the end stays there. */
	const onTurned = () => {
		follow = wasAtEnd;
		grow();
	};

	/** The pen asks first: there is no way back to a phone's earlier chat. */
	let clearing = false;

	const say = (words: string) => {
		if (!words.trim() || !ai || busy || !$isConnected) return false;
		$electronEmitter.emit('ChatSend', words.trim());
		list?.scrollTo(0, list.scrollHeight); // also for who had scrolled up: the answer comes there
		return true;
	};
	const send = () => {
		if (say(text)) sent = { words: text.trim(), at: $chatMessages.length };
	};
	/** The field is empty again when the words are in the chat: without a connection they would be gone. */
	const arrived = (length: number) => {
		if (!sent || length <= sent.at) return;
		if (text.trim() === sent.words) text = '';
		sent = null;
	};
	$: arrived($chatMessages.length);
	$: text, tick().then(grow); // below the line that empties the field
	const onKey = (e: KeyboardEvent) => {
		if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
		e.preventDefault();
		send();
	};
	const pick = (e: Event) => $electronEmitter.emit('ChatPick', (e.currentTarget as HTMLSelectElement).value as ChatAi);
	const fill = (example: string) => {
		text = example;
		input?.focus();
	};
</script>

<svelte:window on:resize={onTurned} />

<section class="chat background-primary-color" aria-label="Chat">
	<header>
		<b class="ai">
			{ai ? CHAT_AIS[ai].name : 'Chat'}
			{#if ai && ais && ais.length > 1}
				<ChevronDown size={16} />
				<!-- Over the name and unseen: as wide as the name, and a tap opens the phone's own list. -->
				<select aria-label="AI" value={ai} disabled={busy} on:change={pick}>
					{#each ais as id (id)}<option value={id}>{CHAT_AIS[id].name}</option>{/each}
				</select>
			{/if}
		</b>
		<b class="who">{$chatPhone?.name ?? ''}</b>
		<button class="btn btn-icon border-transparent" title="New chat" aria-label="New chat" disabled={!$chatMessages.length} on:click={() => (clearing = true)}><SquarePen size={18} strokeWidth={1.75} /></button>
	</header>

	<div class="messages" role="log" bind:this={list} on:scroll={() => (wasAtEnd = atEnd())}>
		{#each $chatMessages as message}
			{#if message.from === 'user'}
				<div class="mine">{#each message.parts as part}{#if part.kind === 'text'}<p>{part.text}</p>{/if}{/each}</div>
			{:else}
				{#each groupSteps(message.parts) as part}
					{#if part.kind === 'text'}
						<ChatText text={part.text} />
					{:else if part.kind === 'note'}
						<p class="note">{part.text}</p>
					{:else if part.kind === 'error'}
						<div class="frame error"><span class="dot dot-danger" /><div class="min-w-0"><ChatText text={part.text} /></div></div>
					{:else if part.kind === 'steps'}
						<p class="note" class:running={part.tools.some((t) => t.state === 'running')}>{stepsWords(part.tools)}</p>
					{:else if part.kind === 'image'}
						<img class="frame picture" src={part.src} alt="Screenshot the AI took" on:load={toEnd} />
					{:else if part.kind === 'preview' && $overlays[part.overlayId]}
						<div class="frame picture"><OverlayPreviewScaled overlayId={part.overlayId} /></div>
					{:else if part.kind === 'options'}
						<div class="frame picture">
							{#each part.options as { id, title } (id)}
								<div class="row"><span class="grow">{title}</span><button class="btn" disabled={!ai || busy} on:click={() => say(`Use "${title}".`)}>Use this</button></div>
							{/each}
						</div>
					{/if}
				{/each}
			{/if}
		{/each}
		{#if busy}<p class="writing" aria-label="Writing"><i /><i /><i /></p>{/if}

		{#if $isConnected === false}
			<p class="note">No connection to the computer, trying again</p>
		{:else if !ais}
			<p class="note">One moment</p>
		{:else if $chatPhone?.off}
			<p>AI access is off. Turn it on at the computer, in Settings.</p>
		{:else if !ai}
			<p>Open the chat in Froggi at the computer to set up an AI.</p>
		{:else if !$chatMessages.length}
			<div class="frame">
				{#each EXAMPLES as example}<button class="row" on:click={() => fill(example)}>{example}</button>{/each}
			</div>
		{/if}
	</div>

	<form on:submit|preventDefault={send}>
		<textarea rows="1" maxlength="20000" placeholder="Ask about Froggi" aria-label="Message" enterkeyhint="send" bind:this={input} bind:value={text} on:keydown={onKey} />
		{#if busy}
			<button class="btn btn-main" type="button" on:click={() => $electronEmitter.emit('ChatStop')}>Stop</button>
		{:else}
			<button class="btn btn-main" disabled={!ai || !text.trim() || !$isConnected}>Send</button>
		{/if}
	</form>
</section>

<ConfirmModal bind:open={clearing} on:confirm={() => $electronEmitter.emit('ChatNew')}>Start a new chat? This one is deleted.</ConfirmModal>

<style>
	/* Between the top of the screen and the bar. Only the messages scroll. */
	.chat { position: fixed; inset: 0 0 var(--bar, 0rem); display: flex; flex-direction: column; font-size: 0.9375rem; line-height: 1.5; }
	header { display: flex; align-items: center; gap: 0.5rem; min-height: 3rem; margin: 0 0.75rem; border-bottom: 1px solid var(--line-color); }
	b { font-weight: 600; }
	.ai { position: relative; display: flex; flex: none; align-items: center; gap: 0.25rem; min-height: 2.5rem; font-size: 1rem; }
	.ai:focus-within { text-decoration: underline; text-underline-offset: 0.25rem; }
	.ai select { position: absolute; inset: 0; width: 100%; font-size: 1rem; opacity: 0; cursor: pointer; }
	.who { flex: 1; min-width: 0; overflow: hidden; color: var(--muted-color); font-size: 0.8125rem; text-align: right; text-overflow: ellipsis; white-space: nowrap; }

	.messages { flex: 1; min-height: 0; overflow-y: auto; padding: 0.875rem 0.75rem; -webkit-user-select: text; user-select: text; }
	.messages > .note { margin: 0.375rem 0; overflow-wrap: anywhere; }
	.mine { width: fit-content; max-width: 88%; margin: 1rem 0 1rem auto; padding: 0.5rem 0.75rem; border-radius: 0.375rem; background: var(--tint-color); overflow-wrap: anywhere; }
	.mine p { white-space: pre-wrap; }
	.mine:first-child { margin-top: 0; }
	.error { display: flex; align-items: baseline; gap: 0.625rem; margin: 0.5rem 0; padding: 0.375rem 0.75rem; }
	.picture { display: block; width: 100%; margin: 0.625rem 0; overflow: hidden; }
	.running { animation: pulse 1.4s ease-in-out infinite; }
	.writing { display: flex; gap: 0.25rem; padding: 0.5rem 0; }
	.writing i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: pulse 1.2s ease-in-out infinite; }
	.writing i:nth-child(2) { animation-delay: 0.2s; }
	.writing i:nth-child(3) { animation-delay: 0.4s; }
	@keyframes pulse { 50% { opacity: 0.25; } }

	form { display: flex; align-items: flex-end; gap: 0.5rem; margin: 0.5rem 0.75rem 0.625rem; padding: 0.375rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; }
	/* A phone zooms in on a field with smaller text. */
	textarea { flex: 1; min-width: 0; max-height: 9rem; padding: 0.3125rem 0.375rem; resize: none; background: transparent; font-size: 1rem; line-height: 1.4; outline: none; }
	textarea::placeholder { color: var(--muted-color); }
	form .btn { height: 2.125rem; }
</style>
