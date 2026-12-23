<script context="module" lang="ts">
	import { writable } from 'svelte/store';

	interface ValueField {
		insert: (key: string) => void;
		focus: () => void;
		/** The text that is selected in it. */
		selected: () => string;
	}
	/** The field the cursor was in last: a value, "More…" and a secret go there. */
	export const activeKeyField = writable<ValueField | null>(null);
	const fields: { field: ValueField; multiline: boolean }[] = [];
	/** Where a value goes when no field was clicked yet: the big one (a body), else the first. */
	export const firstKeyField = () => (fields.find((f) => f.multiline) ?? fields[0])?.field;
</script>

<script lang="ts">
	import { createEventDispatcher, onMount, tick } from 'svelte';
	import { templateKeys } from '$lib/utils/flowEngine';
	import { keyHtml, keyWords, PLAIN_NAMES, type KeyNames } from './keyText';

	// A text field that shows each {{key}} as a small label with its name. `value` stays text with {{keys}}.
	// An editable box, no textarea: a label is one piece in it (a button, see keyHtml) that is selected and deleted whole.
	// Typing and deleting are the browser's own, and everything this file puts in goes through execCommand: only then does the
	// browser's undo know about it. So the box is drawn anew only when `value` was changed from outside.
	export let value = '';
	export let names: KeyNames = PLAIN_NAMES;
	export let multiline = false;
	export let rows = 6;
	/** The body of a web request. */
	export let code = false;
	/** An example, may hold {{keys}}. */
	export let placeholder = '';
	export let label = '';
	/** An address or a key: painted over in pictures an AI takes of Froggi's window (services/mcp/windowPicture.ts). */
	export let secret = false;
	/** What to say about a value nothing fills in. */
	export let unknownNote = '';

	const dispatch = createEventDispatcher<{ change: void; input: void }>();
	let box: HTMLElement;
	/** The text the box shows, and the one it had when `change` was last sent. */
	let shown = '';
	let sent = '';
	/** Where the cursor was: a button or a window that inserts something takes it away. */
	let cursor: Range | null = null;

	/** What the box holds (or a piece of it), as text with {{keys}}. */
	const read = (node: Node): string =>
		Array.from(node.childNodes)
			.map((n) => (n.nodeType === 3 ? (n as Text).data.replace(/\u00a0/g, ' ') : n.nodeName === 'BR' ? '\n' : (n as HTMLElement).dataset?.key ? `{{${(n as HTMLElement).dataset.key}}}` : (n.nodeName === 'DIV' && n.previousSibling ? '\n' : '') + read(n)))
			.join('');
	/** A new box each time: undo can't bring back a text from before. */
	let drawn = 0;
	const draw = async () => {
		const typing = document.activeElement === box;
		const { scrollTop, style } = box;
		drawn++;
		await tick();
		if (!box) return;
		box.style.height = style.height; // dragged by its corner
		// An empty last line needs one more line break, or the cursor can't be in it.
		box.innerHTML = keyHtml(shown, names, true) + (shown.endsWith('\n') ? '\n' : '');
		cursor = null;
		if (typing) focus();
		box.scrollTop = scrollTop;
	};
	const rename = (now: KeyNames) => {
		for (const part of Array.from(box.querySelectorAll<HTMLInputElement>('[data-key]'))) {
			const key = part.dataset.key ?? '';
			if (part.value !== now.label(key)) part.value = now.label(key);
			part.classList.toggle('value-unknown', !now.known(key));
		}
	};
	$: if (box && String(value ?? '') !== shown) {
		shown = sent = String(value ?? '');
		draw();
	}
	$: if (box) rename(names);
	$: unknown = [...new Set(templateKeys(shown).filter((key) => !key.startsWith('secret.') && !names.known(key)))];

	const select = (range: Range) => {
		const now = getSelection();
		now?.removeAllRanges();
		now?.addRange(range);
	};
	const labelAt = (node: Node | null | undefined) => (node instanceof Element ? node : node?.parentElement)?.closest('[data-key]');
	/** The browser can put the cursor inside a label (a click under the text, a value just put in). Nothing can be typed there. */
	const leaveLabel = (after = false) => {
		const now = getSelection();
		const label = now?.isCollapsed ? labelAt(now.focusNode) : null;
		if (!now || !label) return;
		const beside = document.createRange();
		if (after || now.focusOffset) beside.setStartAfter(label);
		else beside.setStartBefore(label);
		select(beside);
	};
	/** The key somebody means with {{key}}, or with a value's name: {{Player name}}. */
	const keyMeant = (typed: string) => {
		const [asKey] = templateKeys(typed);
		return asKey && names.known(asKey) ? asKey : names.keyOf?.(typed.slice(2, -2).trim()) ?? asKey;
	};
	const put = (text: string) => {
		// An address that was wrapped over two lines goes on without a space.
		const line = multiline ? text.replace(/\r\n?/g, '\n') : text.replace(/\s*[\r\n]+\s*/g, secret ? '' : ' ');
		if (!line) return;
		// Line breaks at the end show nothing by themselves: Enter makes those.
		const words = line.replace(/\n+$/, '');
		const html = keyHtml(words.replace(/\{\{[^{}]*\}\}/g, (typed) => { const key = keyMeant(typed); return key ? `{{${key}}}` : typed; }), names, true);
		document.execCommand('insertHTML', false, html);
		for (let i = words.length; i < line.length; i++) document.execCommand('insertLineBreak');
		leaveLabel(true);
	};
	const send = () => {
		if (shown === sent) return;
		sent = shown;
		dispatch('change');
	};

	/** A {{key}} (or {{Player name}}) typed by hand becomes a label with its last }. */
	const nameTyped = () => {
		const { focusNode: node, focusOffset: at } = getSelection() ?? {};
		if (node?.nodeType !== 3 || !at) return;
		const [typed] = (node as Text).data.slice(0, at).match(/\{\{[^{}]*\}\}$/) ?? [];
		if (!typed || !keyMeant(typed)) return;
		getSelection()?.setBaseAndExtent(node, at - typed.length, node, at);
		put(typed);
	};
	const onInput = (e: Event) => {
		if ((e as InputEvent).inputType === 'insertText' && (e as InputEvent).data === '}') nameTyped();
		value = shown = read(box).replace(/\n$/, '');
		dispatch('input');
	};
	/** Deleting by word stops at a label, and takes only the label when the cursor is beside it. Safari goes on to the word behind. */
	const deleteWord = (e: InputEvent) => {
		const [taken] = e.getTargetRanges();
		if (!taken) return;
		const range = document.createRange();
		range.setStart(taken.startContainer, taken.startOffset);
		range.setEnd(taken.endContainer, taken.endOffset);
		const labels = Array.from(box.querySelectorAll('[data-key]')).filter((label) => range.intersectsNode(label));
		const forward = e.inputType === 'deleteWordForward', next = labels[forward ? 0 : labels.length - 1];
		if (!next || !getSelection()?.isCollapsed) return;
		e.preventDefault();
		if (forward) range.setEndBefore(next);
		else range.setStartAfter(next);
		if (!read(range.cloneContents())) range.selectNode(next);
		select(range);
		document.execCommand('delete');
	};
	const onBeforeInput = (e: InputEvent) => {
		if (/^format/.test(e.inputType) || (!multiline && /^insert(Paragraph|LineBreak)$/.test(e.inputType))) e.preventDefault();
		else if (e.inputType === 'insertParagraph') {
			e.preventDefault();
			document.execCommand('insertLineBreak');
		} else if (e.inputType === 'insertText' && /[\r\n]/.test(e.data ?? '')) {
			// Several lines at once, from a phone's keyboard.
			e.preventDefault();
			put(e.data ?? '');
		} else if (/^deleteWord/.test(e.inputType)) deleteWord(e);
	};
	const onCopy = (e: ClipboardEvent) => {
		const now = getSelection();
		if (!now?.rangeCount || now.isCollapsed) return;
		e.preventDefault();
		e.clipboardData?.setData('text/plain', read(now.getRangeAt(0).cloneContents()));
		if (e.type === 'cut') document.execCommand('delete');
	};
	const onDrop = (e: DragEvent) => {
		e.preventDefault();
		const at = document.caretRangeFromPoint?.(e.clientX, e.clientY);
		if (at && box.contains(at.startContainer)) select(at);
		box.focus();
		put(e.dataTransfer?.getData('text/plain') ?? '');
	};
	/** A press on a label marks it (left to itself the button takes the focus, and typed words are lost). Dragging goes on from it. */
	const onPress = (e: MouseEvent) => {
		const part = labelAt(e.target as Node);
		if (!part) return;
		e.preventDefault();
		const now = getSelection();
		const range = document.createRange();
		range.selectNode(part);
		const isHere = box.contains(now?.anchorNode ?? null);
		if (!isHere) select(range);
		box.focus();
		if (e.shiftKey && isHere && now?.anchorNode) {
			const before = range.comparePoint(now.anchorNode, now.anchorOffset) < 0;
			return now.extend(before ? range.endContainer : range.startContainer, before ? range.endOffset : range.startOffset);
		}
		if (e.button) return now?.containsNode(part) ? undefined : select(range); // a menu is for what is marked
		select(range);
		const stop = () => removeEventListener('mousemove', drag);
		const drag = (to: MouseEvent) => {
			if (!to.buttons) return stop();
			if (!box || labelAt(to.target as Node) === part) return;
			// Past the box: up to its first or last letter.
			const { top, bottom, left, right } = box.getBoundingClientRect(), over = to.clientY < top, under = to.clientY > bottom;
			const x = over ? left + 2 : under ? right - 2 : Math.min(Math.max(to.clientX, left + 2), right - 2);
			const at = document.caretRangeFromPoint?.(x, over ? top + 2 : under ? bottom - 2 : to.clientY);
			if (!at || !box.contains(at.startContainer)) return;
			const back = at.compareBoundaryPoints(Range.START_TO_START, range) <= 0;
			now?.setBaseAndExtent(back ? range.endContainer : range.startContainer, back ? range.endOffset : range.startOffset, at.startContainer, at.startOffset);
		};
		addEventListener('mousemove', drag);
		addEventListener('mouseup', stop, { once: true });
	};
	const remember = () => {
		if (!box?.contains(getSelection()?.focusNode ?? null)) return;
		leaveLabel();
		cursor = getSelection()?.getRangeAt(0).cloneRange() ?? null;
	};

	/** Back to where the cursor was, else to the end. The focus comes last: a box without a cursor scrolls to its start. */
	const focus = () => {
		if (cursor && box.contains(cursor.startContainer)) select(cursor);
		else {
			getSelection()?.selectAllChildren(box);
			getSelection()?.collapseToEnd();
		}
		box.focus();
	};

	export const field: ValueField = {
		focus,
		insert: (key) => {
			const fold = box.closest('details');
			if (fold) fold.open = true; // nothing can be put into a field that isn't shown
			if (!cursor || !box.contains(cursor.startContainer)) box.innerHTML = keyHtml(shown, names, true);
			focus();
			// A secret can be the whole address: it takes the place of a lone "https://".
			if (key.startsWith('secret.') && /^https?:\/\/$/.test(shown)) getSelection()?.selectAllChildren(box);
			put(`{{${key}}}`);
			remember();
			send();
		},
		selected: () => {
			const text = cursor && box.contains(cursor.startContainer) ? read(cursor.cloneContents()) : '';
			return text.includes('{{') ? '' : text; // a label isn't something to keep secret
		},
	};
	onMount(() => {
		const me = { field, multiline };
		fields.push(me);
		return () => {
			fields.splice(fields.indexOf(me), 1);
			activeKeyField.update((f) => (f === field ? null : f));
		};
	});
</script>

<svelte:document on:selectionchange={remember} />

<div class="named">
	{#if label}<span class="note" aria-hidden="true">{label}</span>{/if}
	<div class="key-field" class:code class:multi={multiline} data-secret={secret || undefined}>
		{#if !shown}<div class="ghost" aria-hidden="true">{@html keyHtml(placeholder, names)}</div>{/if}
		{#key drawn}
		<div
			bind:this={box}
			class="text"
			style:min-height={multiline ? `${rows * 1.4 + 0.7}rem` : undefined}
			contenteditable="true"
			role="textbox"
			tabindex="0"
			aria-multiline={multiline}
			aria-label={label || keyWords(placeholder, names)}
			spellcheck="false"
			on:focus={() => activeKeyField.set(field)}
			on:blur={send}
			on:beforeinput={onBeforeInput}
			on:input={onInput}
			on:copy={onCopy}
			on:cut={onCopy}
			on:paste|preventDefault={(e) => put(e.clipboardData?.getData('text/plain') ?? '')}
			on:dragstart|preventDefault
			on:drop={onDrop}
			on:mousedown={onPress}
			on:keydown
		/>
		{/key}
	</div>
	{#if unknown.length}
		<p class="note unknown">{unknownNote || `Nothing here is called ${unknown.map((key) => `"${names.label(key)}"`).join(' or ')}, so it stays empty.`}</p>
	{/if}
</div>

<style>
	.named { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
	.key-field { position: relative; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; color: var(--secondary-color); }
	.key-field:focus-within { border-color: var(--secondary-color); }
	.text, .ghost { padding: 0.35rem 0.5rem; line-height: 1.4rem; white-space: pre-wrap; overflow-wrap: anywhere; }
	.text { position: relative; max-height: 9rem; overflow-y: auto; outline: none; cursor: text; -webkit-user-select: text; user-select: text; }
	.text :global(.value) { cursor: default; -webkit-user-select: none; user-select: none; }
	.ghost { position: absolute; inset: 0; overflow: hidden; color: var(--muted-color); }
	.ghost :global(.value) { background: none; color: inherit; }
	.multi .text { max-height: none; overflow: auto; resize: vertical; }
	.code { font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace; font-size: 0.75rem; }
	.unknown { overflow-wrap: anywhere; color: var(--danger-color); }
</style>
