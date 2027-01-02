<script lang="ts" module>
	import { attachments, type Attached } from '$lib/utils/chatFiles';

	/** What was typed and attached and isn't in the chat yet, for when they come back from another page. */
	let draft = '';
	const attached = attachments(true);
	/** What was sent last, and how long the chat was then. */
	let sent: { words: string; files: Attached[]; at: number } | null = null;
</script>

<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	/**
	 * The chat on a phone that may use it: its own conversation, with the AIs that are set up at the computer. No settings, no
	 * earlier chats. Electron holds the conversation and checks every message (electron/services/chat/phoneChats.ts).
	 */
	import { onMount, tick } from 'svelte';
	import { ChevronDown, Plus, Square, SquarePen } from 'lucide-svelte';
	import Attachments from './Attachments.svelte';
	import ChatAsk from './ChatAsk.svelte';
	import ChatQueue from './ChatQueue.svelte';
	import ChatText from './ChatText.svelte';
	import ChatThought from './ChatThought.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import { CHAT_AIS, type ChatAi, type ChatPart } from '$lib/models/types/chat';
	import { groupSteps, optionPath, previewPath, stepsWords } from '$lib/utils/chatText';
	import { MOST_ATTACHED } from '$lib/utils/reportFiles';
	import { chatMessages, chatPhone, electronEmitter, isConnected, overlays } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	let examples = $derived(['Who won the last game?', 'Is OBS connected?', ...($chatPhone?.without?.includes('build') ? [] : ['Help me design an overlay, step by step'])]);

	let ais = $derived($chatPhone?.ais);
	let ai = $derived($chatPhone?.ai);
	let busy = $derived(!!$chatPhone?.busy);

	// All that was said so far, also after the connection was gone.
	watch(() => $isConnected, (on) => {
		if (on) $electronEmitter.emit('ChatRequest');
	});
	// An AI that is set up or started meanwhile shows up by itself.
	onMount(() => {
		const waiting = setInterval(() => $isConnected && !ai && $electronEmitter.emit('ChatRequest'), 10_000);
		return () => {
			clearInterval(waiting);
			draft = text;
		};
	});

	let text = $state(draft);
	let input: HTMLTextAreaElement = $state()!;
	let list: HTMLElement = $state()!;
	let picker: HTMLInputElement = $state()!;
	let adder: HTMLButtonElement = $state()!;

	// Follow the answer, unless the person scrolled up to read.
	let follow = true;
	const onScroll = () => (follow = list.scrollHeight - list.scrollTop - list.clientHeight < 80);
	const toEnd = () => follow && list?.scrollTo(0, list.scrollHeight);
	$effect(() => {
		void [$chatMessages, $chatPhone, $isConnected];
		toEnd();
	});

	/** As tall as its text: phones don't know `field-sizing` yet. */
	const grow = () => {
		if (!input) return;
		input.style.height = 'auto';
		input.style.height = `${input.scrollHeight}px`;
		toEnd(); // the messages have less room now
	};

	/** The one overlay that plays: each is a page with a connection of its own, and Froggi has few for other devices. The newest, or the one they tapped. */
	type Shown = Extract<ChatPart, { kind: 'preview' }> | Extract<ChatPart, { kind: 'options' }>['options'][number];
	let newest = $derived($chatMessages.flatMap(({ parts }) => parts).flatMap((part): Shown[] => (part.kind === 'preview' ? [part] : part.kind === 'options' ? part.options.slice(0, 1) : [])).at(-1));
	let picked: Shown | undefined = $state.raw();
	let playing = $derived(picked ?? newest);
	watch(() => newest, () => {
		picked = undefined;
	});

	/** The pen asks first: there is no way back to a phone's earlier chat. */
	let clearing = $state(false);

	const say = (words: string, files: Attached[] = []) => {
		if (!(words.trim() || files.length) || !ai || !$isConnected) return false;
		$electronEmitter.emit('ChatSend', words.trim(), undefined, files.map(({ name, data }) => ({ name, data, about: '' })));
		list?.scrollTo(0, list.scrollHeight); // also for who had scrolled up: the answer comes there
		return true;
	};
	/** Photos take a moment over a slow line. */
	let sending = $state(false);
	const send = () => {
		const { files, reading } = $attached;
		if (!reading && say(text, files)) [sent, sending] = [{ words: text.trim(), files, at: $chatMessages.length }, !!files.length];
	};
	/** The field is empty again when the words are in the chat: without a connection they would be gone. */
	const arrived = () => {
		const { words, at } = sent ?? {};
		const said = $chatMessages.slice(at).filter(({ from }) => from === 'user').map(({ parts }) => parts.find((part) => part.kind === 'text')?.text);
		if (!sent || ![...said, ...($chatPhone?.waiting ?? []).map(({ text }) => text)].some((text) => (text ?? '') === words)) return;
		if (text.trim() === sent.words) text = '';
		attached.takeAway(...sent.files);
		sent = null;
	};
	watch(() => [$chatMessages.length, $chatPhone?.waiting], arrived);
	// It is in the chat, was turned down, or the connection is gone: what Froggi got whole stands in the chat when it is back.
	watch(() => [$chatPhone, $chatMessages.length, $isConnected], () => {
		sending = false;
	});
	watch(() => text, () => void tick().then(grow)); // below the line that empties the field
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

<!-- Turned: the field gets another height, and who was at the end stays there. -->
<svelte:window onresize={grow} />

<section class="chat background-primary-color" aria-label="Chat">
	<header>
		<b class="ai">
			{ai ? CHAT_AIS[ai].name : 'Chat'}
			{#if ai && ais && ais.length > 1}
				<ChevronDown size={16} />
				<!-- Over the name and unseen: as wide as the name, and a tap opens the phone's own list. -->
				<select aria-label="AI" value={ai} disabled={busy} onchange={pick}>
					{#each ais as id (id)}<option value={id}>{CHAT_AIS[id].name}</option>{/each}
				</select>
			{/if}
		</b>
		<b class="who">{$chatPhone?.name ?? ''}</b>
		<button class="btn btn-icon border-transparent" title="New chat" aria-label="New chat" disabled={!$chatMessages.length} onclick={() => (clearing = true)}><SquarePen size={18} strokeWidth={1.75} /></button>
	</header>

	<div class="messages" role="log" bind:this={list} onscroll={onScroll}>
		{#each $chatMessages as message}
			{#if message.from === 'user'}
				<div class="mine">
					{#each message.parts as part}
						{#if part.kind === 'file'}<figure>{#if part.picture}<img src={part.picture} alt="" onload={toEnd} />{/if}<figcaption class="note">{part.name}</figcaption></figure>{:else if part.kind === 'text'}<p>{part.text}</p>{/if}
					{/each}
				</div>
			{:else}
				{#each groupSteps(message.parts) as part}
					{#if part.kind === 'text'}
						<ChatText text={part.text} />
					{:else if part.kind === 'note'}
						<ChatThought text={part.text} />
					{:else if part.kind === 'error'}
						<div class="frame error"><span class="dot dot-danger"></span><div class="min-w-0"><ChatText text={part.text} /></div></div>
					{:else if part.kind === 'steps'}
						<p class="note" class:running={part.tools.some((t) => t.state === 'running')}>{stepsWords(part.tools)}</p>
					{:else if part.kind === 'ask'}
						<ChatAsk {part} />
					{:else if part.kind === 'image'}
						<img class="frame picture" src={part.src} alt="Screenshot the AI took" onload={toEnd} />
					{:else if part.kind === 'preview' && $overlays[part.overlayId]}
						{@const { title, aspectRatio: { width, height } } = $overlays[part.overlayId]}
						<div class="frame picture">
							{#if part === playing}<iframe title="Overlay preview" src={previewPath(part)} style="aspect-ratio: {width / height}"></iframe>{/if}
							<div class="row"><span class="grow">{title}</span>{#if part !== playing}<button class="btn" onclick={() => (picked = part)}>Show</button>{/if}</div>
						</div>
					{:else if part.kind === 'options'}
						<div class="frame picture">
							{#each part.options as option (option.id)}
								{@const { id, title } = option}
								{#if option === playing}<iframe {title} src={optionPath(id)} style="aspect-ratio: {part.shape}"></iframe>{/if}
								<div class="row"><span class="grow">{title}</span>{#if option !== playing}<button class="btn" onclick={() => (picked = option)}>Show</button>{/if}<button class="btn" disabled={!ai || busy} onclick={() => say(`Use "${title}".`)}>Use this</button></div>
							{/each}
						</div>
					{/if}
				{/each}
			{/if}
		{/each}
		{#if busy}<p class="writing" aria-label="Writing"><i></i><i></i><i></i></p>{/if}
		{#if $chatPhone}<ChatQueue waiting={$chatPhone.waiting} {busy} />{/if}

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
				{#each examples as example}<button class="row" onclick={() => fill(example)}>{example}</button>{/each}
			</div>
		{/if}
	</div>

	<form onsubmit={prevent(send)}>
		<div class="files" hidden={!$attached.files.length && !$attached.reading && !$attached.problem}><Attachments {attached} {adder} locked={sending} /></div>
		<input type="file" hidden multiple bind:this={picker} onchange={attached.pick} />
		<button class="btn btn-icon border-transparent" type="button" title="Photos and files" aria-label="Add photos and files" bind:this={adder} disabled={!ai || sending || $attached.files.length + $attached.reading >= MOST_ATTACHED} onclick={() => picker.click()}><Plus size={20} strokeWidth={1.75} /></button>
		<textarea rows="1" maxlength="20000" placeholder="Ask about Froggi" aria-label="Message" enterkeyhint="send" bind:this={input} bind:value={text} onkeydown={onKey} onpaste={attached.paste}></textarea>
		{#if busy}<button class="btn btn-icon" type="button" title="Stop" aria-label="Stop" onclick={() => $electronEmitter.emit('ChatStop')}><Square size={12} fill="currentColor" /></button>{/if}
		<button class="btn btn-main" disabled={!ai || !(text.trim() || $attached.files.length) || $attached.reading > 0 || sending || !$isConnected}>{sending ? 'Sending…' : 'Send'}</button>
	</form>
</section>

<ConfirmModal bind:open={clearing} onconfirm={() => $electronEmitter.emit('ChatNew')}>Start a new chat? This one is deleted.</ConfirmModal>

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
	figure { display: inline-block; max-width: 100%; margin: 0 0.5rem 0.25rem 0; vertical-align: bottom; }
	figure img { max-width: 100%; max-height: 9rem; border-radius: 0.25rem; }
	.error { display: flex; align-items: baseline; gap: 0.625rem; margin: 0.5rem 0; padding: 0.375rem 0.75rem; }
	.picture { display: block; width: 100%; margin: 0.625rem 0; overflow: hidden; }
	.picture iframe { display: block; width: 100%; border: 0; }
	.running { animation: pulse 1.4s ease-in-out infinite; }
	.writing { display: flex; gap: 0.25rem; padding: 0.5rem 0; }
	.writing i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: pulse 1.2s ease-in-out infinite; }
	.writing i:nth-child(2) { animation-delay: 0.2s; }
	.writing i:nth-child(3) { animation-delay: 0.4s; }
	@keyframes pulse { 50% { opacity: 0.25; } }

	form { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 0.375rem; margin: 0.5rem 0.75rem 0.625rem; padding: 0.375rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; }
	.files { --photo: 3.5rem; flex-basis: 100%; min-width: 0; max-height: 12rem; overflow-y: auto; }
	.files[hidden] { display: none; }
	/* A phone zooms in on a field with smaller text. */
	textarea { flex: 1; min-width: 0; max-height: 9rem; padding: 0.3125rem 0.375rem; resize: none; background: transparent; font-size: 1rem; line-height: 1.4; outline: none; }
	textarea::placeholder { color: var(--muted-color); }
	form .btn { height: 2.125rem; }
</style>
