<script module lang="ts">
	import { writable } from 'svelte/store';

	interface ValueField {
		insert: (key: string) => void;
		focus: () => void;
		/** The text that is selected in it. */
		selected: () => string;
	}
	/** The field the cursor was in last: a value, "Insert a value" and a secret go there. */
	export const activeKeyField = writable<ValueField | null>(null);
	const fields: { field: ValueField; multiline: boolean }[] = [];
	/** Where a value goes when no field was clicked yet: the big one (a body), else the first. */
	export const firstKeyField = () => (fields.find((f) => f.multiline) ?? fields[0])?.field;
</script>

<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import { onMount, tick } from 'svelte';
	import { keyInside, templateKeys } from '$lib/utils/flowEngine';
	import { keyHtml, keyWords, PLAIN_NAMES, valueClass, type KeyNames } from './keyText';
	import { watch } from '$lib/utils/watch.svelte';

	// A text field that shows each {{key}} as a small label with its name. `value` stays text with {{keys}}.
	// An editable box, no textarea: a label is one piece in it (a button, see keyHtml) that is selected and deleted whole.
	// Typing and deleting are the browser's own, and everything this file puts in goes through execCommand: only then does the
	// browser's undo know about it. So the box is drawn anew only when `value` was changed from outside.
	interface Props {
		value?: string;
		names?: KeyNames;
		multiline?: boolean;
		rows?: number;
		/** The body of a web request. */
		code?: boolean;
		/** An example, may hold {{keys}}. */
		placeholder?: string;
		label?: string;
		/** An address or a key: painted over in pictures an AI takes of Froggi's window (services/mcp/windowPicture.ts). */
		secret?: boolean;
		/** What to say about a value nothing fills in. */
		unknownNote?: string;
		/** A pressed value can get a text for while it is empty: {{percent ?? 0}}. */
		ifEmpty?: boolean;
		onchange?: () => void;
		oninput?: () => void;
	}

	let {
		value = $bindable(),
		names = PLAIN_NAMES,
		multiline = false,
		rows = 6,
		code = false,
		placeholder = '',
		label = '',
		secret = false,
		unknownNote = '',
		ifEmpty = true,
		onchange,
		oninput
	}: Props = $props();

	let box: HTMLElement = $state()!;
	/** The text the box shows, and the one it had when `change` was last sent. */
	let shown = $state('');
	let sent = $state('');
	/** What the others heard last, or what came from them. */
	let known = '';
	/** Where the cursor was: a button or a window that inserts something takes it away. (`selectionchange` alone can come after that.) */
	let cursor: Range | null = null;

	/** What the box holds (or a piece of it), as text with {{keys}}. */
	const read = (node: Node): string =>
		Array.from(node.childNodes)
			.map((n) => (n.nodeType === 3 ? (n as Text).data.replace(/\u00a0/g, ' ') : n.nodeName === 'BR' ? '\n' : (n as HTMLElement).dataset?.key ? `{{${(n as HTMLElement).dataset.key}}}` : (n.nodeName === 'DIV' && n.previousSibling ? '\n' : '') + read(n)))
			.join('');
	/** A new box each time: undo can't bring back a text from before. */
	let drawn = $state(0);
	const draw = async () => {
		const typing = box.parentElement?.contains(document.activeElement);
		const { scrollTop, style } = box;
		drawn++;
		await tick();
		if (!box) return;
		box.style.height = style.height; // dragged by its corner
		// An empty last line needs one more line break, or the cursor can't be in it.
		box.innerHTML = keyHtml(shown, names, true) + (shown.endsWith('\n') ? '\n' : '');
		cursor = pressed = null;
		if (typing) focus();
		box.scrollTop = scrollTop;
	};
	const labels = () => Array.from(box.querySelectorAll<HTMLInputElement>('[data-key]'));
	/** The {{key}} of a label, as text. */
	const keyOf = (label: HTMLElement) => `{{${label.dataset.key}}}`;
	const rename = (now: KeyNames) => {
		for (const label of labels()) {
			const name = keyWords(keyOf(label), now);
			if (label.value !== name) label.value = name;
			label.className = valueClass(now, templateKeys(keyOf(label))[0] ?? '');
		}
	};
	let notInExample = $derived([...new Set(templateKeys(shown).filter((key) => names.isNotInExample?.(key)))]);
	let empty = $derived(templateKeys(shown).flatMap((key) => { const at = names.empty?.(key); return at ? [{ key, ...at }] : []; })[0]);
	let unknown = $derived([...new Set(templateKeys(shown).filter((key) => !key.startsWith('secret.') && !names.known(key)))]);

	const select = (range: Range) => {
		const now = getSelection();
		now?.removeAllRanges();
		now?.addRange(range);
	};
	const labelAt = (node: Node | null | undefined) => (node instanceof Element ? node : node?.parentElement)?.closest<HTMLInputElement>('[data-key]');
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
	/** The key somebody means with {{key}}, or with a value's name: {{Player name}}. What comes after ?? stays with it. */
	const keyMeant = (typed: string) => {
		const [asKey] = templateKeys(typed), [name, ...other] = typed.slice(2, -2).split('??');
		const key = asKey && names.known(asKey) ? asKey : names.keyOf?.(name.trim()) ?? names.asSent?.(name.trim()) ?? asKey;
		return key && keyInside(key, other.length ? other.join('??') : undefined);
	};
	const put = (text: string) => {
		// An address that was wrapped over two lines goes on without a space.
		const line = multiline ? text.replace(/\r\n?/g, '\n') : text.replace(/\s*[\r\n]+\s*/g, secret ? '' : ' ');
		if (!line) return;
		// Line breaks at the end show nothing by themselves: Enter makes those.
		const words = line.replace(/\n+$/, '');
		pressed = null; // it takes the place of a marked value
		const html = keyHtml(words.replace(/\{\{[^{}]*\}\}/g, (typed) => { const key = keyMeant(typed); return key ? `{{${key}}}` : typed; }), names, true);
		document.execCommand('insertHTML', false, html);
		for (let i = words.length; i < line.length; i++) document.execCommand('insertLineBreak');
		leaveLabel(true);
	};
	let later: ReturnType<typeof setTimeout> | undefined;
	const tell = () => {
		clearTimeout(later);
		if (shown === known) return;
		value = known = shown;
		oninput?.();
	};
	/** They hear it a moment later: Chrome ends the undo step when something leaves the page while a letter comes in. */
	const tellSoon = () => {
		shown = read(box).replace(/\n$/, '');
		clearTimeout(later);
		later = setTimeout(tell);
	};
	const send = () => {
		tell();
		if (shown === sent) return;
		sent = shown;
		onchange?.();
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
		tellSoon();
	};
	/** Deleting by word stops at a label, and takes only the label when the cursor is beside it. Safari goes on to the word behind. */
	const deleteWord = (e: InputEvent) => {
		const [taken] = e.getTargetRanges();
		if (!taken) return;
		const range = document.createRange();
		range.setStart(taken.startContainer, taken.startOffset);
		range.setEnd(taken.endContainer, taken.endOffset);
		const beside = labels().filter((label) => range.intersectsNode(label));
		const forward = e.inputType === 'deleteWordForward', next = beside[forward ? 0 : beside.length - 1];
		if (!next || !getSelection()?.isCollapsed) return;
		e.preventDefault();
		if (forward) range.setEndBefore(next);
		else range.setStartAfter(next);
		if (!read(range.cloneContents())) range.selectNode(next);
		select(range);
		document.execCommand('delete');
	};
	const onBeforeInput = (e: InputEvent) => {
		if (pressed && /^insert(Text|Paragraph|LineBreak)$/.test(e.inputType) && !/[\r\n]/.test(e.data ?? '')) {
			// Typed right after the press: it is meant for the line that just opened. (Backspace and paste are for the value.)
			e.preventDefault();
			if (e.data) other = e.data, onOther();
			tick().then(() => (input?.focus(), input?.setSelectionRange(input.value.length, input.value.length)));
		} else if (/^format/.test(e.inputType) || (!multiline && /^insert(Paragraph|LineBreak)$/.test(e.inputType))) e.preventDefault();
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
		box.focus({ preventScroll: true }); // a box that is higher than its panel would jump away from under the mouse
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
		if (pressed && !isMarked(pressed)) pressed = null;
	};

	/** The value that was pressed, what it uses while it is empty, and the line for that. */
	let pressed: HTMLInputElement | null = $state(null);
	let other = $state('');
	let line: HTMLElement = $state()!;
	let input: HTMLInputElement = $state()!;
	let under = $state(0);
	/** It is all that is selected. */
	const isMarked = (label: HTMLElement) => !!cursor && read(cursor.cloneContents()) === keyOf(label) && cursor.intersectsNode(label);
	/** Under its value. Under the box when that is scrolled out of it. */
	const place = () => {
		if (!pressed) return;
		const { top, height } = box.getBoundingClientRect(), at = pressed.getBoundingClientRect().bottom - top;
		under = (at > 0 && at < height ? at : height) + 3;
	};
	const placed = (node: HTMLElement) => {
		const size = new ResizeObserver(place);
		size.observe(node);
		return { destroy: () => size.disconnect() };
	};
	const openLine = async (label: HTMLInputElement | null | undefined) => {
		const [key] = label ? templateKeys(keyOf(label)) : [];
		if (!ifEmpty || !label || !key || key.startsWith('secret.') || !names.known(key) || !isMarked(label)) return;
		pressed = label;
		other = label.dataset.key?.split('??').slice(1).join('??').trim() ?? '';
		place();
		await tick();
		line?.scrollIntoView({ block: 'nearest' });
	};
	const onClick = (e: MouseEvent) => {
		remember();
		openLine(labelAt(e.target as Node));
	};
	/** Marked with shift and an arrow key: Tab goes on to the line. */
	const onKeyUp = (e: KeyboardEvent) => {
		if (pressed || !(e.key === 'Shift' || (e.shiftKey && e.key.startsWith('Arrow')))) return;
		remember();
		openLine(labels().find(isMarked));
	};
	const onKeyDown = (e: KeyboardEvent) => {
		if (!pressed || e.key !== 'Escape') return;
		pressed = null;
		e.preventDefault();
		e.stopPropagation();
	};
	/** The label itself changes, so the browser's undo goes on with the text around it. */
	const onOther = () => {
		if (!pressed) return;
		const text = other.replace(/[{}]/g, '').trim();
		pressed.dataset.key = keyInside(templateKeys(keyOf(pressed))[0], text || undefined);
		rename(names);
		tellSoon();
		place();
	};
	/** Done with it: what comes next goes behind the value. */
	const leaveOther = (back = false) => {
		if (!pressed) return;
		cursor = document.createRange();
		cursor.setStartAfter(pressed);
		pressed = null;
		send();
		if (back) focus();
	};
	const onLeave = (e: FocusEvent) => {
		if ((e.currentTarget as Node).contains(e.relatedTarget as Node | null)) return;
		if (e.target === box) pressed = null;
		else leaveOther();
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
			clearTimeout(later);
			fields.splice(fields.indexOf(me), 1);
			activeKeyField.update((f) => (f === field ? null : f));
		};
	});

	watch(() => [box, value] as const, () => {
		const now = String(value ?? '');
		if (!box || now === known) return;
		known = shown = sent = now;
		draw();
	});
	watch(() => [box, names] as const, ([el, now]) => {
		if (el) rename(now);
	});
</script>

<svelte:document onselectionchange={remember} />

<div class="named">
	{#if label}<span class="note" aria-hidden="true">{label}</span>{/if}
	<div class="key-field" class:code class:multi={multiline} data-secret={secret || undefined} onfocusout={onLeave}>
		{#if !shown}<div class="ghost" aria-hidden="true">{!code && placeholder.includes('{{') ? 'For example ' : ''}{@html keyHtml(placeholder, { ...names, known: () => true, from: undefined })}</div>{/if}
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
			onfocus={() => activeKeyField.set(field)}
			onblur={() => (remember(), send())}
			onbeforeinput={onBeforeInput}
			oninput={onInput}
			oncopy={onCopy}
			oncut={onCopy}
			onpaste={prevent((e: ClipboardEvent) => put(e.clipboardData?.getData('text/plain') ?? ''))}
			ondragstart={(e) => e.preventDefault()}
			ondrop={onDrop}
			onmousedown={onPress}
			onclick={onClick}
			onkeydown={onKeyDown}
			onkeyup={onKeyUp}
			onscroll={place}
			use:placed
		></div>
		{/key}
		{#if pressed}
			<div bind:this={line} class="if-empty" style:top="{under}px">
				<!-- A press on the words keeps the cursor where it is, and then goes to the field. -->
				<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
				<label class="contents" onmousedown={(e) => e.target instanceof HTMLInputElement || e.preventDefault()}>
					If empty, use
					<input bind:this={input} class="field" type="text" autocomplete="off" bind:value={other} oninput={onOther} onkeydown={(e) => { e.stopPropagation(); if (/^(Enter|Escape)$/.test(e.key)) { e.preventDefault(); leaveOther(true); } }} />
				</label>
			</div>
		{/if}
	</div>
	{#if unknown.length}
		<p class="note unknown">{unknownNote || `Nothing here is called ${unknown.map((key) => `"${names.label(key)}"`).join(' or ')}. Pick a value under Insert.`}</p>
	{/if}
	{#if empty}<p class="note missing">{names.label(empty.key)} is always empty here: {empty.why}. "{empty.works}" would work.</p>{/if}
	{#if notInExample.length}<p class="note missing">The example has no {notInExample.map(names.label).join(' or ')}</p>{/if}
</div>

<style>
	.named { display: flex; flex-direction: column; gap: 0.25rem; min-width: 0; }
	.key-field { position: relative; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; color: var(--secondary-color); }
	.key-field:focus-within { border-color: var(--secondary-color); }
	.text, .ghost { padding: 0.35rem 0.5rem; line-height: 1.4rem; white-space: pre-wrap; overflow-wrap: anywhere; }
	.text { position: relative; max-height: 9rem; overflow-y: auto; outline: none; cursor: text; -webkit-user-select: text; user-select: text; }
	.text :global(.value) { cursor: default; -webkit-user-select: none; user-select: none; }
	.ghost { position: absolute; inset: 0; overflow: hidden; color: var(--muted-color); }
	.ghost :global(.value) { padding: 0; border: 0; background: none; color: inherit; font: inherit; }
	.multi .text { max-height: none; overflow: auto; resize: vertical; }
	.code .text, .code .ghost { font-family: ui-monospace, 'Cascadia Code', 'Fira Code', monospace; font-size: 0.75rem; }
	.unknown { overflow-wrap: anywhere; color: var(--danger-color); }
	.missing { overflow-wrap: anywhere; color: var(--warning-ink); }
	/* Over what comes below: nothing moves when a value is pressed. One row, also when the field is narrow. */
	.if-empty { position: absolute; z-index: 5; left: -1px; right: -1px; min-width: 12.5rem; scroll-margin: 0.5rem; display: flex; flex-wrap: wrap; align-items: center; gap: 0.25rem 0.5rem; padding: 0.35rem 0.5rem; border: 1px solid var(--secondary-color); border-radius: 0.25rem; background: var(--primary-color); }
	.if-empty .field { flex: 1 1 5rem; width: 0; min-width: 0; }
</style>
