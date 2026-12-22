<script context="module" lang="ts">
	import { tick } from 'svelte';
	import { get } from 'svelte/store';
	import { chatOpen, electronEmitter } from '$lib/utils/store.svelte';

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
</script>

<script lang="ts">
	/**
	 * The chat with the person's own AI: a column beside the app (routes/+layout.svelte), never on top of it. Electron
	 * holds the conversation (electron/services/chat/chatService.ts); this shows it and sends what the person types.
	 */
	import { afterUpdate, beforeUpdate, onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { ArrowUp, Check, ChevronDown, ChevronRight, Eye, History, Image, KeyRound, LoaderCircle, Plus, Square, SquarePen, Trash2, Wrench, X } from 'lucide-svelte';
	import ChatServers from './ChatServers.svelte';
	import ChatText from './ChatText.svelte';
	import ChatUsage from './ChatUsage.svelte';
	import { CHAT_AIS, CHAT_EFFORTS, type ChatAi, type ChatFile, type ChatPart } from '$lib/models/types/chat';
	import { BACKEND_PORT, CHAT_WIDTH } from '$lib/models/const';
	import { contentOf, lookAt } from '$lib/utils/chatFiles';
	import { groupSteps, openPageLine, stepKind, stepName, stepsWords } from '$lib/utils/chatText';
	import { extensionsOf, fileProblem } from '$lib/utils/overlayFiles';
	import { chatHistory, chatMessages, chatStatus, currentOverlayEditor, isEditPage, overlays, statsScene } from '$lib/utils/store.svelte';

	const AIS = Object.entries(CHAT_AIS) as [ChatAi, (typeof CHAT_AIS)[ChatAi]][];
	const ICONS = { look: Eye, picture: Image, change: Wrench };
	const MOST_FILES = 20;

	$: status = $chatStatus;
	$: ai = CHAT_AIS[status?.ai ?? 'claude'];
	$: ready = status?.setup === 'ready';
	$: efforts = status?.models.find((m) => m.id === status?.model)?.efforts ?? [];
	$: examples = $isEditPage
		? ['What does this overlay show?', 'Add a stock counter that pops when a stock is lost', 'Give this overlay a cleaner look']
		: ['Make an overlay with names, percent and stocks', 'Is my OBS connected?', 'Switch my OBS scene when a game starts'];

	let text = '';
	let key = '';
	/** What is open under the header. */
	let box: 'key' | 'history' | null = null;
	/** What is open above the message field. */
	let sheet: 'usage' | 'servers' | null = null;
	let deleting: string | null = null;
	let input: HTMLTextAreaElement;
	let list: HTMLElement;
	let modelPicker: HTMLSelectElement;
	let effortPicker: HTMLSelectElement;

	$: if ($chatOpen) open();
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
	const toEnd = () => follow && list?.scrollTo(0, list.scrollHeight);
	beforeUpdate(() => (follow = !list || list.scrollHeight - list.scrollTop - list.clientHeight < 80));
	afterUpdate(toEnd);

	const say = (words: string, attached: ChatFile[] = []) => {
		if (!(words.trim() || attached.length) || !ready || status?.busy) return false;
		$electronEmitter.emit('ChatSend', words, openPageLine($page.url.pathname, $statsScene, $isEditPage ? $overlays[$page.params.overlay] : undefined, $currentOverlayEditor?.itemId), attached);
		follow = true;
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
	let marked = 0;
	$: typed = /^\/(\w*)$/.exec(text)?.[1].toLowerCase();
	$: commands = typed === undefined ? [] : COMMANDS.filter(({ name }) => name.startsWith(typed ?? '') && (name !== 'model' || modelPicker) && (name !== 'effort' || effortPicker));
	$: marked = Math.min(marked, Math.max(0, commands.length - 1));
	const run = (command: (typeof COMMANDS)[number]) => {
		text = '';
		marked = 0;
		command.run();
	};

	/** Attached to the message that is being written. */
	let files: ChatFile[] = [];
	let reading = 0;
	let fileNote = '';
	let picker: HTMLInputElement;
	async function attach(added: File[]) {
		fileNote = '';
		for (const file of added) {
			const wrong = files.length + reading >= MOST_FILES ? `Up to ${MOST_FILES} files at once.` : fileProblem(file.name, file.size);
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
		const pasted = Array.from(e.clipboardData?.files ?? []);
		// Text from Word and the like brings a picture of itself along. A copied file brings its name as text.
		const words = e.clipboardData?.getData('text/plain');
		if (!pasted.length || (words && !pasted.some((file) => words.includes(file.name)))) return;
		e.preventDefault();
		void attach(pasted);
	};
	let dropping = false;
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
		text = example;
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
	/** The limit that is closest to its end. */
	$: limit = status?.usage?.limits.reduce((a, b) => (b.used > a.used ? b : a));
	$: used = limit ? `${limit.used}%` : (status?.cost ?? 0) >= 0.005 ? `$${status?.cost?.toFixed(2)}` : '';
	$: waiting = $chatMessages.at(-1)?.parts.some((p) => p.kind === 'ask' && p.state === 'open');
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
</script>

<svelte:window on:dragover={keepWindow} on:drop={keepWindow} />

{#if $chatOpen}
	<!-- The app has shortcuts of its own (arrows, undo, delete): typing here must not reach them. -->
	<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
	<aside class="chat background-primary-color text-secondary-color" style="width: {CHAT_WIDTH}px" aria-label="Chat" class:dropping on:keydown|stopPropagation on:dragover={onDragOver} on:drop={onDrop}>
		<header>
			<span class="pick ai">
				<select aria-label="AI" value={status?.ai} on:change={pickAi}>
					{#each AIS as [id, { name }]}<option value={id}>{name}</option>{/each}
				</select>
				<ChevronDown size={14} />
			</span>
			<span class="flex-1" />
			{#if ready && ai.keyPage}
				<button class="icon" title="API key" aria-label="API key" aria-expanded={box === 'key'} on:click={() => toggle('key')}><KeyRound size={15} strokeWidth={1.75} /></button>
			{/if}
			<button class="icon" title="Earlier chats" aria-label="Earlier chats" aria-expanded={box === 'history'} on:click={() => toggle('history')}><History size={16} strokeWidth={1.75} /></button>
			<button class="icon" title="New chat" aria-label="New chat" disabled={!$chatMessages.length} on:click={newChat}><SquarePen size={16} strokeWidth={1.75} /></button>
			<button class="icon" title="Close" aria-label="Close chat" on:click={() => showChat(false)}><X size={18} strokeWidth={1.75} /></button>
		</header>

		{#if box === 'history'}
			<ul class="history">
				{#each $chatHistory as { id, title, ai, updatedAt } (id)}
					<li>
						{#if deleting === id}
							<span>Delete this chat?</span>
							<button class="link" on:click={() => $electronEmitter.emit('ChatDelete', id)}>Delete</button>
							<button class="link" on:click={() => (deleting = null)}>Keep</button>
						{:else}
							<button class="old" on:click={() => showOld(id)}><span>{title}</span><small>{CHAT_AIS[ai].name}, {when(updatedAt)}</small></button>
							<button class="icon" title="Delete" aria-label="Delete this chat" on:click={() => (deleting = id)}><Trash2 size={14} strokeWidth={1.75} /></button>
						{/if}
					</li>
				{:else}
					<li><span>Your chats show up here</span></li>
				{/each}
			</ul>
		{:else if box === 'key' && ready && status}
			<div class="access">
				{#if status.hasKey}
					<p>{ai.name} uses your API key.</p>
					<button class="btn action" on:click={() => saveKey('')}>Remove key</button>
				{:else}
					<p>{ai.name} uses your own plan. You can use an API key instead.</p>
					<form class="key" on:submit|preventDefault={() => saveKey(key)}>
						<input type="password" autocomplete="off" placeholder="API key" aria-label="API key" bind:value={key} />
						<button class="btn action" disabled={!key.trim()}>Save</button>
					</form>
				{/if}
			</div>
		{/if}

		<div class="messages" role="log" bind:this={list}>
			{#each $chatMessages as message, i}
				{#if message.from === 'user'}
					<div class="mine">
						{#each message.parts as part}
							{#if part.kind === 'file'}<figure title={part.about}>{#if part.picture}<img src={part.picture} alt="" on:load={toEnd} />{/if}<figcaption>{part.name}</figcaption></figure>{:else if 'text' in part}<p>{part.text}</p>{/if}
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
							<div class="error border-danger"><ChatText text={part.text} /></div>
						{:else if part.kind === 'ask'}
							{#if part.state === 'open'}
								<div class="card ask" role="alert">
									<p>{part.server}: <b>{stepName({ name: part.step })}</b></p>
									{#if part.input}<pre>{part.input}</pre>{/if}
									<div>
										<button class="btn action" on:click={() => $electronEmitter.emit('ChatAllow', part.id, true)}>Allow</button>
										<button class="link" on:click={() => $electronEmitter.emit('ChatAllow', part.id, false)}>Don't allow</button>
									</div>
								</div>
							{:else}
								<p class="note">{part.server}: {stepName({ name: part.step })}, {part.state === 'yes' ? 'allowed' : 'not allowed'}</p>
							{/if}
						{:else if part.kind === 'image'}
							<img class="card picture" src={part.src} alt="Screenshot the AI took" on:load={toEnd} />
						{:else if part.kind === 'preview'}
							{@const overlay = $overlays[part.overlayId]}
							<div class="card">
								<iframe title="Overlay preview" loading="lazy" src={previewUrl(part)} style="aspect-ratio: {shape(part.overlayId)}; width: min(100%, {26 * shape(part.overlayId)}rem)" />
								<div class="under">
									<span>{overlay?.title ?? 'Preview'}</span>
									{#if overlay && $page.params.overlay !== part.overlayId}<button class="link" on:click={() => goto(`/obs/overlay/${overlay.id}`)}>Open in the editor</button>{/if}
								</div>
							</div>
						{:else if part.kind === 'options'}
							{#each part.options as { id, title } (id)}
								<div class="card">
									<iframe {title} loading="lazy" src={optionUrl(id)} style="aspect-ratio: {part.shape}; width: min(100%, {26 * part.shape}rem)" />
									<div class="under">
										<span>{title}</span>
										<button class="btn action" disabled={!ready || status?.busy} on:click={() => say(`Use "${title}".`)}>Use this</button>
									</div>
								</div>
							{/each}
						{:else if part.kind === 'steps'}
							<!-- Open while it happens, one line when it is done. -->
							<details class="steps" open={writing && p === shown.length - 1}>
								<summary class:busy={part.tools.some((t) => t.state === 'running')}><ChevronRight size={14} />{stepsWords(part.tools)}</summary>
								<ul class="card">
									{#each part.tools as tool (tool.id)}
										{@const about = $overlays[tool.about ?? '']?.title ?? tool.about ?? ''}
										<li>
											<svelte:component this={ICONS[stepKind(tool)]} size={14} strokeWidth={1.75} />
											<span>{stepName(tool)}</span>
											<code title={about}>{about}</code>
											{#if tool.state === 'running'}<LoaderCircle size={14} class="running" />{:else if tool.state === 'failed'}<X size={14} class="failed" aria-label="Failed" />{:else}<Check size={14} class="done" aria-label="Done" />{/if}
										</li>
									{/each}
								</ul>
							</details>
						{/if}
					{/each}
				{/if}
			{/each}
			{#if status?.busy && !waiting}<p class="writing" aria-label="Writing"><i /><i /><i /></p>{/if}

			{#if !status || status.setup === 'checking'}
				<p class="note">One moment</p>
			{:else if !ready}
				<div class="card setup">
					{#if status.setup === 'mcp-off'}
						<p class="title">Let {ai.name} into Froggi</p>
						<p>It can look at your overlays, flows, stats and Froggi's window, and change things when you ask.</p>
						<button class="btn action" on:click={turnOn}>Turn on</button>
					{:else if status.setup === 'not-installed'}
						<p class="title">Install {ai.program}</p>
						<p>{ai.name === ai.program ? '' : `${ai.name} answers through ${ai.program} on this computer. `}The chat starts by itself when it is installed.</p>
						<button class="btn action" on:click={() => openPage(ai.installPage)}>Install page</button>
					{:else if status.setup === 'unsupported'}
						<p class="title">Update {ai.program}</p>
						<p>The chat works with OpenCode 2 (2.5 or newer) and OpenCode 1.</p>
						<button class="btn action" on:click={() => openPage(ai.installPage)}>Install page</button>
					{:else if status.setup === 'not-running'}
						<p class="title">Start LM Studio</p>
						<p>In LM Studio, open <b>Developer</b> and start the server. In its <b>Server Settings</b>, turn on <b>Allow per-request MCPs</b>.</p>
						<button class="btn action" on:click={() => openPage(ai.installPage)}>Get LM Studio</button>
					{:else if status.setup === 'no-model'}
						<p class="title">Get a model</p>
						{#if status.ai === 'opencode'}
							<p>In OpenCode, connect a provider with <b>/connect</b>. Its models show up here.</p>
						{:else}
							<p>Download a model with tool use in LM Studio. The bigger it is, the better it builds.</p>
						{/if}
					{:else}
						<p class="title">Connect {ai.name}</p>
						{#if status.ai === 'chatgpt'}
							<button class="btn action" disabled={status.signingIn} on:click={() => $electronEmitter.emit('ChatSignIn')}>{status.signingIn ? 'Finish in your browser' : 'Sign in with ChatGPT'}</button>
							<p class="note">or use an API key</p>
						{:else if status.plan}
							<p>Sign in once with <code>claude</code> in a terminal, or use an API key.</p>
						{/if}
						<form class="key" on:submit|preventDefault={() => saveKey(key)}>
							<input type="password" autocomplete="off" placeholder="API key" aria-label="API key" bind:value={key} />
							<button class="btn action" disabled={!key.trim()}>Save</button>
						</form>
						{#if ai.keyPage}<button class="link" on:click={() => openPage(ai.keyPage)}>Get an API key</button>{/if}
					{/if}
				</div>
			{:else if !$chatMessages.length}
				<div class="start">
					<p class="title">Ask {ai.name}, or let it build</p>
					{#each examples as example}<button class="card example" on:click={() => fill(example)}>{example}</button>{/each}
				</div>
			{/if}
		</div>

		{#if commands.length}
			<ul class="commands" id="chat-commands" role="listbox" aria-label="Commands">
				{#each commands as command, i (command.name)}
					<!-- svelte-ignore a11y-click-events-have-key-events (the message field has the keys) -->
					<li id="chat-{command.name}" role="option" aria-selected={i === marked} on:mouseenter={() => (marked = i)} on:mousedown|preventDefault={() => run(command)}><b>/{command.name}</b><span>{command.about}</span></li>
				{/each}
			</ul>
		{:else if sheet && status}
			<section class="sheet" aria-label={sheet === 'usage' ? 'Usage' : 'MCP servers'}>
				<div class="sheet-top">
					<p class="title">{sheet === 'usage' ? 'Usage' : 'MCP servers'}</p>
					<button class="icon" title="Close" aria-label="Close" on:click={() => (sheet = null)}><X size={16} strokeWidth={1.75} /></button>
				</div>
				{#if sheet === 'usage'}<ChatUsage {status} />{:else}<ChatServers />{/if}
			</section>
		{/if}

		<form class="write" on:submit|preventDefault={send}>
			{#if files.length || reading || fileNote}
				<div class="files">
					{#each files as file, i (file)}
						<div class="attached" title={file.about}>
							<img src={file.picture} alt="" />
							<span>{file.name}</span>
							<button type="button" title="Take away" aria-label="Take {file.name} away" on:click={() => (files = files.filter((_, n) => n !== i))}><X size={13} /></button>
						</div>
					{/each}
					{#if reading}<LoaderCircle size={16} class="running" aria-label="Reading the file" />{/if}
					{#if fileNote}<p class="wrong">{fileNote}</p>{/if}
				</div>
			{/if}
			<textarea
				rows="1" placeholder="Ask {ai.name}" aria-label="Message" aria-controls="chat-commands" aria-activedescendant={commands.length ? `chat-${commands[marked]?.name}` : undefined}
				bind:this={input} bind:value={text} on:keydown={onKey} on:paste={onPaste}
			/>
			<div class="tools">
				<input type="file" hidden multiple accept={extensionsOf('image', 'video', 'font').join()} bind:this={picker} on:change={pickFiles} />
				<button class="icon" type="button" title="Attach images, videos or fonts" aria-label="Attach files" on:click={() => picker.click()}><Plus size={17} strokeWidth={1.75} /></button>
				{#if used}
					<button class="used" class:nearly={(limit?.used ?? 0) >= 90} type="button" title={limit ? `${limit.name}: ${used} used` : 'What this chat has cost'} on:click={() => (sheet = sheet === 'usage' ? null : 'usage')}>{used}</button>
				{/if}
				<span class="flex-1" />
				{#if status && status.models.length > 1}
					<span class="pick" title={status.models.find((m) => m.id === status?.model)?.name}>
						<select aria-label="Model" value={status.model} on:change={pickModel} bind:this={modelPicker}>
							{#each status.models as { id, name }}<option value={id}>{name}</option>{/each}
						</select>
						<ChevronDown size={14} />
					</span>
				{/if}
				{#if status && efforts.length}
					<span class="pick shrink-0" title="More effort: it thinks longer and uses more">
						<select aria-label="Effort" value={status.effort} on:change={pickEffort} bind:this={effortPicker}>
							<option value="">Standard effort</option>
							{#each efforts as effort}<option value={effort}>{CHAT_EFFORTS[effort]}</option>{/each}
						</select>
						<ChevronDown size={14} />
					</span>
				{/if}
				{#if status?.busy}
					<button class="send" title="Stop" aria-label="Stop" type="button" on:click={() => $electronEmitter.emit('ChatStop')}><Square size={11} fill="currentColor" /></button>
				{:else}
					<button class="send" title="Send" aria-label="Send" disabled={!ready || !!reading || !(text.trim() || files.length)}><ArrowUp size={16} strokeWidth={2} /></button>
				{/if}
			</div>
		</form>
	</aside>
{/if}

<style>
	.chat {
		--line: color-mix(in srgb, var(--secondary-color) 22%, transparent);
		--soft: color-mix(in srgb, var(--secondary-color) 6%, transparent);
		/* Behind a picture, so one with a see-through background can be seen. */
		--checks: repeating-conic-gradient(#8885 0 25%, #8882 0 50%) 0 0 / 0.75rem 0.75rem;
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		height: 100%;
		border-right: 1px solid var(--line);
		font-size: 0.85rem;
		line-height: 1.5;
	}
	.card { border: 1px solid var(--line); border-radius: 0.6rem; background: var(--soft); overflow: hidden; }
	.title { font-size: 0.95rem; font-weight: 600; }
	.note { margin: 0.35rem 0; font-size: 0.78rem; opacity: 0.6; white-space: pre-wrap; overflow-wrap: anywhere; }
	.link, .sheet :global(.link) { opacity: 0.65; text-decoration: underline; text-underline-offset: 2px; }
	.link:hover, .sheet :global(.link:hover) { opacity: 1; }
	.dropping { box-shadow: inset 0 0 0 2px var(--secondary-color); }

	header { display: flex; align-items: center; gap: 0.25rem; min-height: 42px; padding: 0 0.5rem 0 0.9rem; border-bottom: 1px solid var(--line); }
	.icon, .sheet :global(.icon) { display: flex; align-items: center; justify-content: center; width: 1.9rem; height: 1.9rem; flex-shrink: 0; border-radius: 0.4rem; opacity: 0.65; }
	.icon:hover, .icon[aria-expanded='true'], .sheet :global(.icon:hover) { opacity: 1; background: var(--soft); }
	.icon:disabled { opacity: 0.25; background: none; }
	/* A picker that looks like its own text. */
	.pick { position: relative; min-width: 0; opacity: 0.75; }
	.pick:hover, .pick:focus-within { opacity: 1; }
	.pick select { appearance: none; field-sizing: content; max-width: 100%; padding-right: 1.15rem; background: transparent; outline: none; cursor: pointer; text-overflow: ellipsis; }
	.pick :global(svg) { position: absolute; right: 0; top: calc(50% - 7px); pointer-events: none; }
	.pick option { background: var(--primary-color); color: var(--secondary-color); }
	.ai { font-size: 0.9rem; font-weight: 600; opacity: 1; }
	.history { max-height: 60%; padding: 0.3rem 0; overflow-y: auto; flex-shrink: 0; border-bottom: 1px solid var(--line); background: var(--soft); scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
	.history li { display: flex; align-items: center; gap: 0.75rem; min-height: 2.9rem; padding: 0 0.5rem 0 0.9rem; }
	.history li:hover { background: var(--soft); }
	.history li > span { flex: 1; opacity: 0.65; }
	.history li > .link { padding: 0.35rem; }
	.old { display: flex; flex: 1; flex-direction: column; min-width: 0; padding: 0.35rem 0; text-align: left; }
	.old span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.old small { font-size: 0.72rem; opacity: 0.55; }
	.access { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; padding: 0.75rem 0.9rem; border-bottom: 1px solid var(--line); background: var(--soft); }

	.messages {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 0.9rem;
		scrollbar-width: thin;
		scrollbar-color: var(--line) transparent;
	}
	.messages :global(*:not(.view-autobar)) { -webkit-user-select: text; user-select: text; }
	.mine {
		width: fit-content;
		max-width: 88%;
		margin: 1.1rem 0 1.1rem auto;
		padding: 0.55rem 0.8rem;
		border-radius: 0.75rem;
		background: color-mix(in srgb, var(--secondary-color) 10%, transparent);
		overflow-wrap: anywhere;
	}
	.mine p { white-space: pre-wrap; }
	.mine:first-child { margin-top: 0; }
	figure { display: inline-block; max-width: 100%; margin: 0 0.5rem 0.35rem 0; vertical-align: bottom; }
	figure img { max-width: 100%; max-height: 6.5rem; border-radius: 0.4rem; background: var(--checks); }
	figcaption { font-size: 0.72rem; opacity: 0.6; }
	.ask { display: flex; flex-direction: column; gap: 0.6rem; padding: 0.75rem 0.8rem; border-color: var(--secondary-color); }
	.ask pre { max-height: 14rem; overflow-y: auto; font: 0.75rem/1.45 ui-monospace, Menlo, Consolas, monospace; white-space: pre-wrap; overflow-wrap: anywhere; opacity: 0.8; }
	.ask div { display: flex; align-items: center; gap: 0.9rem; }
	.error { margin: 0.5rem 0; padding: 0.35rem 0.7rem; border-radius: 0.6rem; }
	.picture { display: block; width: 100%; margin: 0.6rem 0; }
	div.card { margin: 0.6rem 0; }
	iframe { display: block; margin: 0 auto; }
	.under { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; padding: 0.45rem 0.7rem; border-top: 1px solid var(--line); font-size: 0.78rem; }
	.under span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.under button { flex-shrink: 0; }

	.steps { margin: 0.5rem 0; }
	.steps summary { display: flex; align-items: center; gap: 0.3rem; width: fit-content; margin-left: -0.15rem; cursor: pointer; opacity: 0.65; list-style: none; }
	.steps summary:hover { opacity: 1; }
	.steps[open] summary :global(svg) { transform: rotate(90deg); }
	.steps ul { margin-top: 0.4rem; padding: 0.3rem 0; }
	.steps li { display: grid; grid-template-columns: auto auto minmax(0, 1fr) auto; align-items: center; gap: 0.55rem; padding: 0.28rem 0.7rem; font-size: 0.8rem; }
	.steps li > :global(svg:first-child) { opacity: 0.55; }
	.steps code { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 0.72rem ui-monospace, Menlo, Consolas, monospace; opacity: 0.55; }
	.steps :global(.done) { color: color-mix(in srgb, var(--success-color) 65%, var(--secondary-color)); }
	.steps :global(.failed) { color: var(--danger-color); }
	.chat :global(.running) { opacity: 0.6; animation: turn 1s linear infinite; }
	.steps .busy { animation: pulse 1.4s ease-in-out infinite; }
	@keyframes turn { to { transform: rotate(360deg); } }

	.writing { display: flex; gap: 0.25rem; padding: 0.5rem 0; }
	.writing i { width: 5px; height: 5px; border-radius: 50%; background: currentColor; animation: pulse 1.2s ease-in-out infinite; }
	.writing i:nth-child(2) { animation-delay: 0.2s; }
	.writing i:nth-child(3) { animation-delay: 0.4s; }
	@keyframes pulse { 50% { opacity: 0.25; } }

	.start, .setup { display: flex; flex-direction: column; gap: 0.55rem; }
	.setup { align-items: flex-start; padding: 0.9rem; }
	.example { padding: 0.55rem 0.75rem; text-align: left; opacity: 0.8; }
	.example:hover { opacity: 1; }
	.action, .sheet :global(.action) { height: 2rem; padding: 0 0.8rem; font-size: 0.8rem; border: 1px solid var(--secondary-color); border-radius: 0.4rem; flex-shrink: 0; }
	.action:disabled, .sheet :global(.action:disabled) { opacity: 0.4; }
	.key { display: flex; gap: 0.4rem; width: 100%; }
	.key input { flex: 1; min-width: 0; height: 2rem; padding: 0 0.6rem; font-size: 0.8rem; border: 1px solid var(--line); border-radius: 0.4rem; background: transparent; }

	.sheet { display: flex; flex-direction: column; align-items: flex-start; gap: 0.6rem; max-height: 65%; flex-shrink: 0; overflow-y: auto; padding: 0.5rem 0.9rem 0.9rem; border-top: 1px solid var(--line); background: var(--soft); scrollbar-width: thin; scrollbar-color: var(--line) transparent; }
	.sheet :global(.icon) { margin-right: -0.4rem; }
	.sheet-top { display: flex; align-items: center; justify-content: space-between; width: 100%; }
	.commands { flex-shrink: 0; padding: 0.3rem 0; border-top: 1px solid var(--line); background: var(--soft); }
	.commands li { display: flex; gap: 0.75rem; padding: 0.4rem 0.9rem; cursor: pointer; }
	.commands li[aria-selected='true'] { background: color-mix(in srgb, var(--secondary-color) 10%, transparent); }
	.commands b { width: 4.2rem; font-weight: 600; }
	.commands span { opacity: 0.65; }

	.write { margin: 0.6rem; border: 1px solid color-mix(in srgb, var(--secondary-color) 40%, transparent); border-radius: 0.75rem; }
	.write:focus-within { border-color: var(--secondary-color); }
	textarea { display: block; width: 100%; max-height: 11rem; padding: 0.65rem 0.8rem 0.3rem; resize: none; background: transparent; outline: none; field-sizing: content; }
	.tools { display: flex; align-items: center; gap: 0.6rem; padding: 0 0.45rem 0.45rem 0.8rem; font-size: 0.8rem; }
	.tools .icon { margin: 0 -0.35rem 0 -0.4rem; }
	.used { opacity: 0.6; font-variant-numeric: tabular-nums; }
	.used:hover { opacity: 1; }
	.used.nearly { color: var(--danger-color); opacity: 1; }
	.files { display: flex; flex-wrap: wrap; align-items: center; gap: 0.4rem; max-height: 9.5rem; overflow-y: auto; padding: 0.6rem 0.6rem 0; }
	.attached { display: flex; align-items: center; gap: 0.45rem; max-width: 100%; padding: 0.25rem 0.35rem 0.25rem 0.25rem; border: 1px solid var(--line); border-radius: 0.5rem; font-size: 0.75rem; }
	.attached img { width: 2rem; height: 2rem; border-radius: 0.3rem; object-fit: contain; background: var(--checks); }
	.attached span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.attached button { opacity: 0.6; }
	.attached button:hover { opacity: 1; }
	.wrong { width: 100%; font-size: 0.75rem; color: var(--danger-color); }
	.send { display: flex; align-items: center; justify-content: center; width: 1.9rem; height: 1.9rem; flex-shrink: 0; border-radius: 0.5rem; background: var(--secondary-color); color: var(--primary-color); }
	.send:disabled { background: color-mix(in srgb, var(--secondary-color) 10%, transparent); color: var(--secondary-color); opacity: 0.6; }
</style>
