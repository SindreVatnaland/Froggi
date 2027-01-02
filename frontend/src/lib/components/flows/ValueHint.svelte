<script lang="ts">
	// What a value is, while it is pointed at: on the canvas, in a field, under Insert and in "Insert a value". Its card lights up.
	import { onDestroy } from 'svelte';
	import { templateKeys } from '$lib/utils/flowEngine';
	import { showValue } from '$lib/utils/flowLabels';
	import { fromClass, type KeyNames, type ValueFrom } from './keyText';

	interface Props {
		/** The names as a card has them (null: the whole flow's). */
		namesOf: (card: string | null) => KeyNames;
		selected: string | null;
		/** The cards to light up. */
		onlit: (cards: string[]) => void;
	}

	let { namesOf, selected, onlit }: Props = $props();

	let hint: { title: string; about: string; example: string; from: ValueFrom[]; style: string } | undefined = $state.raw();
	let at: Element | null = null;
	let timer: ReturnType<typeof setTimeout> | undefined;
	const hide = () => {
		clearTimeout(timer);
		if (at) onlit([]);
		at = null;
		hint = undefined;
	};
	const WIDTH = 288, GAP = 8;
	const show = (el: HTMLElement) => {
		if (!el.isConnected) return hide();
		const key = el.dataset.value ?? templateKeys(`{{${el.dataset.key}}}`)[0];
		if (!key) return;
		const names = namesOf(el.closest<HTMLElement>('.svelte-flow__node')?.dataset.id ?? selected);
		const from = key.startsWith('secret.') ? [] : names.from?.(key) ?? [], example = names.known(key) ? names.example?.(key) : undefined;
		const { left, top, bottom } = el.getBoundingClientRect(), panel = el.closest('aside')?.getBoundingClientRect().left ?? 0;
		// Left of the panel, over the canvas. Elsewhere under the value.
		const isBeside = panel > WIDTH + 2 * GAP, low = innerHeight - 180;
		const x = isBeside ? panel - WIDTH - GAP : Math.max(GAP, Math.min(left, innerWidth - WIDTH - GAP));
		const y = isBeside ? `top: ${Math.max(GAP, Math.min(top, low))}px` : bottom > low ? `bottom: ${innerHeight - top + GAP}px` : `top: ${bottom + GAP}px`;
		hint = {
			title: names.label(key),
			about: key.startsWith('secret.') ? 'A stored password, token or address' : names.known(key) ? names.about(key) : 'Nothing here fills it',
			example: example === undefined || example === null || example === '' ? '' : showValue(example).slice(0, 80),
			from, style: `left: ${x}px; width: ${WIDTH}px; ${y}`,
		};
		onlit(from.flatMap((f) => f.card ?? []));
	};
	const over = (e: Event) => {
		const el = (e.target as Element | null)?.closest?.<HTMLElement>('[data-value], [data-key]') ?? null;
		if (el === at) return;
		hide();
		if (!el || (e.type === 'focusin' && !el.matches(':focus-visible'))) return;
		at = el;
		el.removeAttribute('title'); // the browser's own says less
		timer = setTimeout(() => show(el), 300);
	};
	onDestroy(hide);
</script>

<svelte:document onpointerover={over} onfocusin={over} onpointerdowncapture={hide} onscrollcapture={hide} onkeydowncapture={(e) => e.key === 'Escape' && hide()} />

{#if hint}
	<div class="hint" role="tooltip" style={hint.style}>
		<b>{hint.title}</b>
		{#if hint.about && hint.about !== hint.title}<p>{hint.about}</p>{/if}
		{#if hint.example || hint.from.length}
			<dl>
				{#if hint.example}<dt>Example</dt><dd><span class="tag example">{hint.example}</span></dd>{/if}
				{#each hint.from as from, i (i)}<dt>{i ? 'or' : 'From'}</dt><dd><span class="from {fromClass(from)}"></span> <b>{from.text}</b></dd>{/each}
			</dl>
		{/if}
	</div>
{/if}

<style>
	.hint { position: fixed; z-index: 1000; display: grid; gap: 0.25rem; padding: 0.75rem 0.875rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; background: var(--primary-color); color: var(--secondary-color); font-size: 0.8125rem; overflow-wrap: anywhere; pointer-events: none; }
	dl { display: grid; grid-template-columns: auto 1fr; align-items: baseline; gap: 0.375rem 0.875rem; margin-top: 0.375rem; padding-top: 0.625rem; border-top: 1px solid var(--line-color); }
	dt { color: var(--muted-color); }
	dd { min-width: 0; }
	dd .from { vertical-align: -0.0625rem; margin-right: 0.25rem; }
	.example { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: bottom; }
</style>
