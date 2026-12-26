<script module lang="ts">
	import { tick } from 'svelte';
	import { get } from 'svelte/store';
	import { chatOpen, chatQuestion, electronEmitter } from '$lib/utils/store.svelte';

	/**
	 * Opens or closes the chat. Froggi's window gets wider first (chatWindow.ts) and the chat follows in the same moment,
	 * so the app beside it never jumps. A maximized window stays as it is: then the chat follows after a short wait.
	 */
	export function showChat(open: boolean) {
		// Beside the chat the page scrolls in its own area instead of in the window (routes/+layout.svelte): keep the place.
		const area = document.querySelector('.page');
		const top = (get(chatOpen) ? area?.scrollTop : window.scrollY) ?? 0;
		const follow = async () => {
			clearTimeout(waiting);
			window.removeEventListener('resize', follow);
			chatOpen.set(open);
			await tick();
			(open ? area : window)?.scrollTo(0, top);
		};
		const waiting = setTimeout(follow, 100);
		window.addEventListener('resize', follow);
		get(electronEmitter).emit('ChatOpen', open);
	}

	/** Opens the chat with a question ready to send: the app's way to explain something without a paragraph on the page. */
	export function askChat(question: string) {
		chatQuestion.set(question);
		if (!get(chatOpen)) showChat(true);
	}
</script>

<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	/**
	 * The chat with the person's own AI: a column beside the app (routes/+layout.svelte), never on top of it. Electron
	 * holds the conversation (electron/services/chat/chatService.ts); this shows it and sends what the person types.
	 */
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
	import { ArrowUp, Check, ChevronDown, ChevronRight, Eye, FileText, History, Image, KeyRound, LoaderCircle, Plus, Square, SquarePen, Trash2, Wrench, X } from 'lucide-svelte';
	import ChatServers from './ChatServers.svelte';
	import ChatText from './ChatText.svelte';
	import ChatUsage from './ChatUsage.svelte';
	import { CHAT_AIS, CHAT_EFFORTS, type ChatAi, type ChatFile, type ChatPart } from '$lib/models/types/chat';
	import { BACKEND_PORT, CHAT_WIDTH } from '$lib/models/const';
	import { contentOf, lookAt, pastedFiles } from '$lib/utils/chatFiles';
	import { groupSteps, openPageLine, stepKind, stepName, stepsWords } from '$lib/utils/chatText';
	import { extensionsOf } from '$lib/utils/overlayFiles';
	import { attachProblem, REPORT_FILES } from '$lib/utils/reportFiles';
	import { waitingRow } from '$lib/utils/waitingRow';
	import { chatHistory, chatMessages, chatStatus, currentOverlayEditor, isEditPage, overlays, statsScene } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';
	import { opens } from '$lib/utils/opens';

	const AIS = Object.entries(CHAT_AIS) as [ChatAi, (typeof CHAT_AIS)[ChatAi]][];
	const ICONS = { look: Eye, picture: Image, change: Wrench };
	const MOST_FILES = 20;

	// Its question, or what it needs before it can answer.
	const waits = waitingRow();

	let text = $state('');
	let key = $state('');
	/** What is open under the header. */
	let box: 'key' | 'history' | null = $state(null);
	/** What is open above the message field. */
	let sheet: 'usage' | 'servers' | null = $state(null);
	let deleting: string | null = $state(null);
	let input: HTMLTextAreaElement = $state()!;
	let list: HTMLElement = $state()!;
	let modelPicker: HTMLSelectElement = $state()!;
	let effortPicker: HTMLSelectElement = $state()!;

	async function open() {
		$electronEmitter.emit('ChatRequest');
		await tick();
		input?.focus();
	}
	// Installed, signed in or started meanwhile? Then the chat goes on by itself.
	onMount(() => {
		const waiting = setInterval(() => $chatOpen && status && !ready && !status.signingIn && $electronEmitter.emit('ChatRequest'), 5000);
		return () => clearInterval(waiting);
	});

	// Follow the answer, unless the person scrolled up to read.
	let follow = true;
	const onScroll = () => (follow = list.scrollHeight - list.scrollTop - list.clientHeight < 80);
	const toEnd = () => follow && list?.scrollTo(0, list.scrollHeight);
	$effect(() => {
		void [$chatMessages, status, examples];
		toEnd();
	});

	const say = (words: string, attached: ChatFile[] = []) => {
		if (!(words.trim() || attached.length) || !ready || status?.busy) return false;
		$electronEmitter.emit('ChatSend', words, openPageLine($page.url.pathname, $statsScene, $isEditPage ? $overlays[$page.params.overlay] : undefined, $currentOverlayEditor?.itemId), attached);
		list?.scrollTo(0, list.scrollHeight); // also for who had scrolled up: the answer comes there
		return true;
	};
	const send = () => {
		if (commands.length) return run(commands[marked]);
		if (reading || !say(text, files)) return;
		text = fileNote = '';
		files = [];
		sheet = null;
	};
	const onKey = (e: KeyboardEvent) => {
		if (e.isComposing) return;
		if (commands.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
			e.preventDefault();
			marked = (marked + (e.key === 'ArrowDown' ? 1 : -1) + commands.length) % commands.length;
			return;
		}
		if (e.key === 'Escape') {
			if (commands.length) text = '';
			else sheet = null;
		}
		if (!(e.key === 'Enter' && !e.shiftKey) && !(e.key === 'Tab' && commands.length)) return;
		e.preventDefault();
		send();
	};

	/** Typed as "/mcp". Froggi does these itself, they never reach the AI. */
	const COMMANDS: { name: string; about: string; run: () => void }[] = [
		{ name: 'mcp', about: 'MCP servers this chat can use', run: () => (sheet = 'servers') },
		{ name: 'usage', about: 'How much you have used', run: () => (sheet = 'usage') },
		{ name: 'model', about: 'Pick a model', run: () => modelPicker?.showPicker() },
		{ name: 'effort', about: 'Pick how long it thinks', run: () => effortPicker?.showPicker() },
		{ name: 'clear', about: 'New chat', run: () => newChat() },
		{ name: 'resume', about: 'Earlier chats', run: () => box !== 'history' && toggle('history') },
	];
	let marked = $state(0);
	const run = (command: (typeof COMMANDS)[number]) => {
		text = '';
		marked = 0;
		command.run();
	};

	/** Attached to the message that is being written. */
	let files: ChatFile[] = $state([]);
	let reading = $state(0);
	let fileNote = $state('');
	let picker: HTMLInputElement = $state()!;
	async function attach(added: File[]) {
		fileNote = '';
		for (const file of added) {
			const wrong = files.length + reading >= MOST_FILES ? `Up to ${MOST_FILES} files at once.` : attachProblem(file.name, file.size);
			if (wrong) {
				fileNote = wrong;
				continue;
			}
			reading++;
			try {
				const path = window.electron?.pathForFile(file);
				const ready = { name: file.name, ...(await lookAt(file)), ...(path ? { path } : { data: await contentOf(file) }) };
				files = [...files, ready]; // after the waiting: another one can have come in meanwhile
			} catch {
				fileNote = `"${file.name}" can't be read.`;
			}
			reading--;
		}
		input?.focus();
	}
	const pickFiles = () => {
		void attach(Array.from(picker.files ?? []));
		picker.value = ''; // the same one can be picked again
	};
	const onPaste = (e: ClipboardEvent) => {
		const pasted = pastedFiles(e);
		if (!pasted.length) return;
		e.preventDefault();
		void attach(pasted);
	};
	let dropping = $state(false);
	let left: ReturnType<typeof setTimeout>;
	const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');
	const onDragOver = (e: DragEvent) => {
		if (!hasFiles(e)) return;
		e.preventDefault();
		dropping = true;
		clearTimeout(left);
		left = setTimeout(() => (dropping = false), 400);
	};
	const onDrop = (e: DragEvent) => {
		if (!hasFiles(e)) return;
		e.preventDefault();
		dropping = false;
		void attach(Array.from(e.dataTransfer?.files ?? []));
	};
	/** A file dropped beside a place that takes one would open in the window instead of Froggi. */
	const keepWindow = (e: DragEvent) => {
		if (e.defaultPrevented || !hasFiles(e)) return;
		e.preventDefault();
		if (e.dataTransfer) e.dataTransfer.dropEffect = 'none';
	};
	const fill = (example: string) => {
		text = example.replace('…', ' '); // they write the rest
		input?.focus();
	};
	const newChat = () => {
		box = sheet = null;
		$electronEmitter.emit('ChatNew');
		input?.focus();
	};
	const toggle = (name: 'key' | 'history') => {
		box = box === name ? null : name;
		deleting = null;
		if (box === 'history') $electronEmitter.emit('ChatHistoryRequest');
	};
	const showOld = (id: string) => {
		box = null;
		follow = true;
		$electronEmitter.emit('ChatShow', id);
		input?.focus();
	};
	/** "17:52" today, else "21 Dec". */
	const when = (ms: number) => {
		const date = new Date(ms);
		return date.toDateString() === new Date().toDateString() ? date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : date.toLocaleDateString([], { day: 'numeric', month: 'short' });
	};
	const saveKey = (value: string) => {
		$electronEmitter.emit('ChatKey', value);
		key = '';
		box = null;
	};
	const turnOn = () => {
		$electronEmitter.emit('SetMcpReadEnabled', true);
		$electronEmitter.emit('SetMcpWriteEnabled', true);
	};
	const pickAi = (e: Event) => {
		box = null;
		$electronEmitter.emit('ChatPick', (e.currentTarget as HTMLSelectElement).value as ChatAi);
	};
	const pickModel = (e: Event) => status && $electronEmitter.emit('ChatPick', status.ai, (e.currentTarget as HTMLSelectElement).value);
	const pickEffort = (e: Event) => status && $electronEmitter.emit('ChatPick', status.ai, status.model, (e.currentTarget as HTMLSelectElement).value);
	const openPage = (url: string | undefined) => url && $electronEmitter.emit('OpenUrl', url);

	type Preview = Extract<ChatPart, { kind: 'preview' }>;
	const previewUrl = ({ overlayId, scene, background }: Preview) =>
		`http://127.0.0.1:${BACKEND_PORT}/obs/overlay/${encodeURIComponent(overlayId)}/preview?controls${scene ? `&scene=${encodeURIComponent(scene)}` : ''}${background ? `&bg=${encodeURIComponent(background)}` : ''}`;
	const optionUrl = (id: string) => `http://127.0.0.1:${BACKEND_PORT}/obs/overlay/option/preview?controls&option=${encodeURIComponent(id)}`;
	/** Width : height of an overlay. */
	const shape = (overlayId: string) => {
		const { width, height } = $overlays[overlayId]?.aspectRatio ?? { width: 16, height: 9 };
		return width / height;
	};
	let status = $derived($chatStatus);
	let ai = $derived(CHAT_AIS[status?.ai ?? 'claude']);
	let ready = $derived(status?.setup === 'ready');
	let question = $derived($chatMessages.flatMap((message) => message.parts).find((part) => part.kind === 'ask' && part.state === 'open'));
	watch(() => (!$chatOpen ? 0 : question ? 3 : status && !ready && status.setup !== 'checking' ? 1 : 0), waits.set);
	let efforts = $derived(status?.models.find((m) => m.id === status?.model)?.efforts ?? []);
	let examples = $derived($isEditPage
		? ['What does this overlay show?', 'Add a stock counter that pops when a stock is lost', 'Give this overlay a cleaner look']
		: ['Make an overlay with names, percent and stocks', 'Is my OBS connected?', 'Switch my OBS scene when a game starts', 'I wish Froggi could…']);
	watch(() => $chatOpen, (isOpen) => {
		if (isOpen) void open();
	});
	watch(() => ($chatOpen ? $chatQuestion : ''), (asked) => {
		if (!asked) return;
		text = text.trim() ? `${text}\n${asked}` : asked;
		chatQuestion.set('');
		void tick().then(() => input?.focus());
	});
	let typed = $derived(/^\/(\w*)$/.exec(text)?.[1].toLowerCase());
	let commands = $derived(typed === undefined ? [] : COMMANDS.filter(({ name }) => name.startsWith(typed ?? '') && (name !== 'model' || modelPicker) && (name !== 'effort' || effortPicker)));
	watch(() => commands.length, (n) => {
		marked = Math.min(marked, Math.max(0, n - 1));
	});
	/** The limit that is closest to its end. */
	let limit = $derived(status?.usage?.limits.reduce((a, b) => (b.used > a.used ? b : a)));
	let used = $derived(limit ? `${limit.used}%` : (status?.cost ?? 0) >= 0.005 ? `$${status?.cost?.toFixed(2)}` : '');
	let waiting = $derived($chatMessages.at(-1)?.parts.some((p) => p.kind === 'ask' && p.state === 'open'));
</script>

<svelte:window ondragover={keepWindow} ondrop={keepWindow} />

{#if $chatOpen}
	<!-- The app has shortcuts of its own (arrows, undo, delete): typing here must not reach them. -->
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<aside class="chat background-primary-color text-secondary-color" style="width: {CHAT_WIDTH}px" aria-label="Chat" class:dropping onkeydown={(e) => e.stopPropagation()} ondragover={onDragOver} ondrop={onDrop}>
		<header>
			<span class="pick ai">
				<select aria-label="AI" value={status?.ai} onchange={pickAi}>
					{#each AIS as [id, { name }]}<option value={id}>{name}</option>{/each}
				</select>
				<ChevronDown size={14} />
			</span>
			<span class="flex-1"></span>
			{#if ready && ai.keyPage}
				<button class="btn btn-icon border-transparent" title="API key" aria-label="API key" aria-expanded={box === 'key'} onclick={() => toggle('key')}><KeyRound size={15} strokeWidth={1.75} /></button>
			{/if}
			<button class="btn btn-icon border-transparent" title="Earlier chats" aria-label="Earlier chats" aria-expanded={box === 'history'} onclick={() => toggle('history')}><History size={16} strokeWidth={1.75} /></button>
			<button class="btn btn-icon border-transparent" title="New chat" aria-label="New chat" disabled={!$chatMessages.length} onclick={newChat}><SquarePen size={16} strokeWidth={1.75} /></button>
			<button class="btn btn-icon border-transparent" title="Close" aria-label="Close chat" onclick={() => showChat(false)}><X size={18} strokeWidth={1.75} /></button>
		</header>

		{#if box === 'history'}
			<ul class="history">
				{#each $chatHistory as { id, title, ai, updatedAt } (id)}
					<li class="row">
						{#if deleting === id}
							<span class="grow">Delete this chat?</span>
							<button class="btn-quiet" onclick={() => $electronEmitter.emit('ChatDelete', id)}>Delete</button>
							<button class="btn-quiet" onclick={() => (deleting = null)}>Keep</button>
						{:else}
							<button class="grow text-left" onclick={() => showOld(id)}><span class="block truncate">{title}</span><span class="note">{CHAT_AIS[ai].name}, {when(updatedAt)}</span></button>
							<button class="btn btn-icon border-transparent" title="Delete" aria-label="Delete this chat" onclick={() => (deleting = id)}><Trash2 size={14} strokeWidth={1.75} /></button>
						{/if}
					</li>
				{:else}
					<li class="row note">Your chats show up here</li>
				{/each}
			</ul>
		{:else if box === 'key' && ready && status}
			<div class="access">
				{#if status.hasKey}
					<p>{ai.name} uses your API key.</p>
					<button class="btn" onclick={() => saveKey('')}>Remove key</button>
				{:else}
					<p>{ai.name} uses your own account in {ai.program}. You can use an API key instead.</p>
					<form class="flex w-full gap-2" onsubmit={prevent(() => saveKey(key))}>
						<input class="field flex-1" type="password" autocomplete="off" placeholder="API key" aria-label="API key" bind:value={key} />
						<button class="btn" disabled={!key.trim()}>Save</button>
					</form>
				{/if}
			</div>
		{/if}

		<div class="messages" role="log" bind:this={list} onscroll={onScroll}>
			{#each $chatMessages as message, i}
				{#if message.from === 'user'}
					<div class="mine">
						{#each message.parts as part}
							{#if part.kind === 'file'}<figure title={part.about}>{#if part.picture}<img src={part.picture} alt="" onload={toEnd} />{/if}<figcaption class="note">{part.name}</figcaption></figure>{:else if 'text' in part}<p>{part.text}</p>{/if}
						{/each}
					</div>
				{:else}
					{@const shown = groupSteps(message.parts)}
					{@const writing = !!status?.busy && i === $chatMessages.length - 1}
					{#each shown as part, p}
						{#if part.kind === 'text'}
							<ChatText text={part.text} />
						{:else if part.kind === 'note'}
							<p class="note">{part.text}</p>
						{:else if part.kind === 'error'}
							<div class="frame error"><span class="dot dot-danger"></span><div class="min-w-0"><ChatText text={part.text} /></div></div>
						{:else if part.kind === 'ask'}
							{#if part.state === 'open'}
								<div class="frame ask" class:row-waits={$waits && part === question} role="alert">
									<p>{part.server}: <b>{stepName({ name: part.step })}</b></p>
									{#if part.input}<pre>{part.input}</pre>{/if}
									<div>
										<button class="btn btn-main" onclick={() => $electronEmitter.emit('ChatAllow', part.id, true)}>Allow</button>
										<button class="btn-quiet" onclick={() => $electronEmitter.emit('ChatAllow', part.id, false)}>Don't allow</button>
									</div>
								</div>
							{:else}
								<p class="note">{part.server}: {stepName({ name: part.step })}, {part.state === 'yes' ? 'allowed' : 'not allowed'}</p>
							{/if}
						{:else if part.kind === 'image'}
							<img class="frame picture" src={part.src} alt="Screenshot the AI took" onload={toEnd} />
						{:else if part.kind === 'preview'}
							{@const overlay = $overlays[part.overlayId]}
							<div class="frame card">
								<iframe title="Overlay preview" loading="lazy" src={previewUrl(part)} style="aspect-ratio: {shape(part.overlayId)}; width: min(100%, {26 * shape(part.overlayId)}rem)"></iframe>
								<div class="under">
									<span>{overlay?.title ?? 'Preview'}</span>
									{#if overlay && $page.params.overlay !== part.overlayId}<button class="btn-quiet" onclick={() => goto(`/obs/overlay/${overlay.id}`)}>Open in the editor</button>{/if}
								</div>
							</div>
						{:else if part.kind === 'options'}
							{#each part.options as { id, title } (id)}
								<div class="frame card">
									<iframe {title} loading="lazy" src={optionUrl(id)} style="aspect-ratio: {part.shape}; width: min(100%, {26 * part.shape}rem)"></iframe>
									<div class="under">
										<span>{title}</span>
										<button class="btn" disabled={!ready || status?.busy} onclick={() => say(`Use "${title}".`)}>Use this</button>
									</div>
								</div>
							{/each}
						{:else if part.kind === 'steps'}
							<!-- Open while it happens, one line when it is done. -->
							<details class="steps" use:opens={writing && p === shown.length - 1}>
								<summary class="fold" class:busy={writing && p === shown.length - 1}><ChevronRight size={14} />{stepsWords(part.tools)}</summary>
								<ul class="frame">
									{#each part.tools as tool (tool.id)}
										{@const about = $overlays[tool.about ?? '']?.title ?? tool.about ?? ''}
										{@const [, first, more] = /^(.*?)( and \d+ more)?$/s.exec(about) ?? []}
										{@const Icon = ICONS[stepKind(tool)]}
										<li>
											<Icon size={14} strokeWidth={1.75} />
											<span>{stepName(tool)}</span>
											<code title={about}><span>{first}</span>{more}</code>
											{#if tool.state === 'running'}<LoaderCircle size={14} class="running" />{:else if tool.state === 'failed'}<X size={14} class="failed" aria-label="Failed" />{:else}<Check size={14} class="done" aria-label="Done" />{/if}
										</li>
									{/each}
								</ul>
							</details>
						{/if}
					{/each}
				{/if}
			{/each}
			{#if status?.busy && !waiting}<p class="writing" aria-label="Writing"><i></i><i></i><i></i></p>{/if}

			{#if !status || status.setup === 'checking'}
				<p class="note">One moment</p>
			{:else if !ready}
				<div class="frame setup" class:row-waits={$waits}>
					{#if status.setup === 'mcp-off'}
						<p class="font-bold">Let {ai.name} into Froggi</p>
						<p>It can look at your overlays, flows, stats and Froggi's window, and change things when you ask.</p>
						<button class="btn btn-main" onclick={turnOn}>Turn on</button>
					{:else if status.setup === 'not-installed'}
						<p class="font-bold">Install {ai.program}</p>
						<p>{ai.name === ai.program ? '' : `${ai.name} answers through ${ai.program} on this computer. `}The chat starts by itself when it is installed.</p>
						<button class="btn btn-main" onclick={() => openPage(ai.installPage)}>Install page</button>
					{:else if status.setup === 'unsupported'}
						<p class="font-bold">Update {ai.program}</p>
						<p>The chat works with OpenCode 2 (2.5 or newer) and OpenCode 1.</p>
						<button class="btn btn-main" onclick={() => openPage(ai.installPage)}>Install page</button>
					{:else if status.setup === 'not-running'}
						<p class="font-bold">Start LM Studio</p>
						<p>In LM Studio, open <b>Developer</b> and start the server. In its <b>Server Settings</b>, turn on <b>Allow per-request MCPs</b>.</p>
						<button class="btn btn-main" onclick={() => openPage(ai.installPage)}>Get LM Studio</button>
					{:else if status.setup === 'no-model'}
						<p class="font-bold">Get a model</p>
						{#if status.ai === 'opencode'}
							<p>In OpenCode, connect a provider with <b>/connect</b>. Its models show up here.</p>
						{:else}
							<p>Download a model with tool use in LM Studio. The bigger it is, the better it builds.</p>
						{/if}
					{:else}
						<p class="font-bold">Connect {ai.name}</p>
						{#if ai.program !== ai.name}
							{#if status.signingIn}
								<p>Finish in your browser.</p>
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
				</div>
			{:else if !$chatMessages.length}
				<div class="start">
					<p class="font-bold">Ask {ai.name}, or let it build</p>
					<div class="frame">
						{#each examples as example}<button class="row" onclick={() => fill(example)}>{example}</button>{/each}
					</div>
				</div>
			{/if}
		</div>

		{#if commands.length}
			<ul class="commands" id="chat-commands" role="listbox" aria-label="Commands">
				{#each commands as command, i (command.name)}
					<!-- svelte-ignore a11y_click_events_have_key_events (the message field has the keys) -->
					<li id="chat-{command.name}" role="option" aria-selected={i === marked} onmouseenter={() => (marked = i)} onmousedown={prevent(() => run(command))}><b>/{command.name}</b><span class="note">{command.about}</span></li>
				{/each}
			</ul>
		{:else if sheet && status}
			<section class="sheet" aria-label={sheet === 'usage' ? 'Usage' : 'MCP servers'}>
				<div class="sheet-top">
					<p class="font-bold">{sheet === 'usage' ? 'Usage' : 'MCP servers'}</p>
					<button class="btn btn-icon border-transparent" title="Close" aria-label="Close" onclick={() => (sheet = null)}><X size={16} strokeWidth={1.75} /></button>
				</div>
				{#if sheet === 'usage'}<ChatUsage {status} />{:else}<ChatServers />{/if}
			</section>
		{/if}

		<form class="write" onsubmit={prevent(send)}>
			{#if files.length || reading || fileNote}
				<div class="files">
					{#each files as file, i (file)}
						<div class="attached" title={file.about}>
							{#if file.picture}<img src={file.picture} alt="" />{:else}<FileText size={16} strokeWidth={1.75} />{/if}
							<span>{file.name}</span>
							<button class="btn-quiet" type="button" title="Take away" aria-label="Take {file.name} away" onclick={() => (files = files.filter((_, n) => n !== i))}><X size={13} /></button>
						</div>
					{/each}
					{#if reading}<LoaderCircle size={16} class="running" aria-label="Reading the file" />{/if}
					{#if fileNote}<p class="note wrong">{fileNote}</p>{/if}
				</div>
			{/if}
			<textarea
				rows="1" placeholder="Ask {ai.name}" aria-label="Message" aria-controls="chat-commands" aria-activedescendant={commands.length ? `chat-${commands[marked]?.name}` : undefined}
				bind:this={input} bind:value={text} onkeydown={onKey} onpaste={onPaste}
			></textarea>
			<div class="tools">
				<input type="file" hidden multiple accept={[...extensionsOf('image', 'video', 'font'), ...REPORT_FILES].join()} bind:this={picker} onchange={pickFiles} />
				<button class="btn btn-icon border-transparent" type="button" title="Attach files" aria-label="Attach files" onclick={() => picker.click()}><Plus size={17} strokeWidth={1.75} /></button>
				{#if used}
					{#if (limit?.used ?? 0) >= 90}<span class="dot dot-danger"></span>{/if}
					<button class="btn-quiet tabular-nums" type="button" title={limit ? `${limit.name}: ${used} used` : 'What this chat has cost'} onclick={() => (sheet = sheet === 'usage' ? null : 'usage')}>{used}</button>
				{/if}
				<span class="flex-1"></span>
				{#if status && status.models.length > 1}
					<span class="pick" title={status.models.find((m) => m.id === status?.model)?.name}>
						<select aria-label="Model" value={status.model} onchange={pickModel} bind:this={modelPicker}>
							{#each status.models as { id, name }}<option value={id}>{name}</option>{/each}
						</select>
						<ChevronDown size={14} />
					</span>
				{/if}
				{#if status && efforts.length}
					<span class="pick shrink-0" title="More effort: it thinks longer and uses more">
						<select aria-label="Effort" value={status.effort} onchange={pickEffort} bind:this={effortPicker}>
							<option value="">Standard effort</option>
							{#each efforts as effort}<option value={effort}>{CHAT_EFFORTS[effort]}</option>{/each}
						</select>
						<ChevronDown size={14} />
					</span>
				{/if}
				{#if status?.busy}
					<button class="btn btn-main btn-icon" title="Stop" aria-label="Stop" type="button" onclick={() => $electronEmitter.emit('ChatStop')}><Square size={11} fill="currentColor" /></button>
				{:else}
					<button class="btn btn-main btn-icon" title="Send" aria-label="Send" disabled={!ready || !!reading || !(text.trim() || files.length)}><ArrowUp size={16} strokeWidth={2} /></button>
				{/if}
			</div>
		</form>
	</aside>
{/if}

<style>
	.chat {
		/* Behind a picture, so one with a see-through background can be seen. */
		--checks: repeating-conic-gradient(var(--line-color) 0 25%, var(--primary-color) 0 50%) 0 0 / 0.75rem 0.75rem;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		height: 100%;
		border-right: 1px solid var(--line-color);
		font-size: 0.875rem;
		line-height: 1.5;
	}
	.dropping { outline: 2px solid var(--secondary-color); outline-offset: -2px; }

	header { display: flex; align-items: center; gap: 0.25rem; min-height: 42px; padding: 0 0.5rem 0 0.9rem; border-bottom: 1px solid var(--line-color); }
	header button[aria-expanded='true'] { background: var(--tint-color); }
	/* A picker that looks like its own text. */
	.pick { position: relative; min-width: 0; color: var(--muted-color); }
	.pick:hover, .pick:focus-within, .ai { color: var(--secondary-color); }
	.pick select { appearance: none; field-sizing: content; max-width: 100%; padding-right: 1.15rem; background: transparent; cursor: pointer; text-overflow: ellipsis; }
	.pick :global(svg) { position: absolute; right: 0; top: calc(50% - 7px); pointer-events: none; }
	.pick option { background: var(--primary-color); color: var(--secondary-color); }
	.ai { font-weight: 600; }
	.history { max-height: 60%; overflow-y: auto; flex-shrink: 0; border-bottom: 1px solid var(--line-color); scrollbar-width: thin; }
	.access { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; padding: 0.75rem 0.9rem; border-bottom: 1px solid var(--line-color); }

	.messages { flex: 1; min-height: 0; overflow-y: auto; padding: 0.9rem; scrollbar-width: thin; scrollbar-gutter: stable; }
	.messages :global(*:not(.view-autobar)) { -webkit-user-select: text; user-select: text; }
	.messages > .note { margin: 0.35rem 0; white-space: pre-wrap; overflow-wrap: anywhere; }
	.mine {
		width: fit-content;
		max-width: 88%;
		margin: 1.1rem 0 1.1rem auto;
		padding: 0.55rem 0.8rem;
		border-radius: 0.375rem;
		background: var(--tint-color);
		overflow-wrap: anywhere;
	}
	.mine p { white-space: pre-wrap; }
	.mine:first-child { margin-top: 0; }
	figure { display: inline-block; max-width: 100%; margin: 0 0.5rem 0.35rem 0; vertical-align: bottom; }
	figure img { max-width: 100%; max-height: 6.5rem; border-radius: 0.25rem; background: var(--checks); }
	.ask { display: flex; flex-direction: column; gap: 0.6rem; margin: 0.6rem 0; padding: 0.75rem 0.8rem; }
	.ask pre { max-height: 14rem; overflow-y: auto; font: 0.75rem/1.45 ui-monospace, Menlo, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
	.ask div { display: flex; align-items: center; gap: 0.9rem; }
	.error { display: flex; align-items: baseline; gap: 0.6rem; margin: 0.5rem 0; padding: 0.35rem 0.8rem; }
	.picture { display: block; width: 100%; margin: 0.6rem 0; }
	.card { margin: 0.6rem 0; overflow: hidden; }
	iframe { display: block; margin: 0 auto; }
	.under { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.45rem 0.7rem; border-top: 1px solid var(--line-color); font-size: 0.8125rem; }
	.under span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.steps { margin: 0.5rem 0; }
	.steps summary { margin-left: -0.15rem; }
	.steps ul { margin-top: 0.4rem; padding: 0.3rem 0; }
	.steps li { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; align-items: center; gap: 0.55rem; padding: 0.28rem 0.7rem; font-size: 0.8125rem; }
	.steps li > :global(svg), .steps code { color: var(--muted-color); }
	.steps code { display: flex; white-space: pre; font: 0.75rem ui-monospace, Menlo, Consolas, monospace; }
	.steps code span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } /* only the name gets shorter, not "and 3 more" */
	.steps li > :global(.failed) { color: var(--danger-color); }
	.chat :global(.running) { animation: turn 1s linear infinite; }
	.steps .busy { animation: pulse 1.4s ease-in-out infinite; }
	@keyframes turn { to { transform: rotate(360deg); } }

	.writing { display: flex; gap: 0.25rem; padding: 0.5rem 0; }
	.writing i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: pulse 1.2s ease-in-out infinite; }
	.writing i:nth-child(2) { animation-delay: 0.2s; }
	.writing i:nth-child(3) { animation-delay: 0.4s; }
	@keyframes pulse { 50% { opacity: 0.25; } }

	.start, .setup { display: flex; flex-direction: column; gap: 0.55rem; }
	.setup { align-items: flex-start; padding: 0.9rem; }

	.sheet { display: flex; flex-direction: column; align-items: flex-start; gap: 0.6rem; max-height: 65%; flex-shrink: 0; overflow-y: auto; padding: 0.5rem 0.9rem 0.9rem; border-top: 1px solid var(--line-color); scrollbar-width: thin; }
	.sheet-top { display: flex; align-items: center; justify-content: space-between; width: 100%; }
	.sheet-top button { margin-right: -0.4rem; }
	.commands { flex-shrink: 0; padding: 0.3rem 0; border-top: 1px solid var(--line-color); }
	.commands li { display: flex; align-items: baseline; gap: 0.75rem; padding: 0.4rem 0.9rem; cursor: pointer; }
	.commands li[aria-selected='true'] { background: var(--tint-color); }
	.commands b { width: 4.2rem; font-weight: 600; }

	.write { margin: 0.6rem; border: 1px solid var(--line-color); border-radius: 0.375rem; }
	.write:focus-within { border-color: var(--secondary-color); }
	textarea { display: block; width: 100%; max-height: 11rem; padding: 0.65rem 0.8rem 0.3rem; resize: none; background: transparent; outline: none; field-sizing: content; }
	textarea::placeholder { color: var(--muted-color); }
	.tools { display: flex; align-items: center; gap: 0.5rem; padding: 0 0.4rem 0.4rem; font-size: 0.8125rem; }
	.files { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; max-height: 9.5rem; overflow-y: auto; padding: 0.6rem 0.6rem 0; }
	.attached { display: flex; align-items: center; gap: 0.45rem; max-width: 100%; padding: 0.25rem 0.35rem 0.25rem 0.25rem; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; }
	.attached img { width: 2rem; height: 2rem; object-fit: contain; background: var(--checks); }
	.attached span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.wrong { width: 100%; color: var(--danger-color); }
</style>
