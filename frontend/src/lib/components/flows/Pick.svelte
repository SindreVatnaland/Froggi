<script module lang="ts">
	export interface PickOption {
		value: string;
		label: string;
		/** What is in it, muted at the right. */
		hint?: string;
		group?: string;
		disabled?: boolean;
	}
</script>

<script lang="ts">
	import { ChevronDown } from 'lucide-svelte';
	import { tick } from 'svelte';

	// One of a list, as a <select>, in Froggi's own look: with groups and a hint beside each name, or with a check mark.
	interface Props {
		label: string;
		/** The label is on the card already. */
		quiet?: boolean;
		options: PickOption[];
		value: string;
		onpick: (value: string) => void;
	}
	let { label, quiet = false, options, value, onpick }: Props = $props();

	let open = $state(false);
	let root: HTMLElement = $state()!;
	let button: HTMLButtonElement = $state()!;
	let hinted = $derived(options.some((o) => o.hint));
	let chosen = $derived(options.find((o) => o.value === value));
	const items = () => [...root.querySelectorAll<HTMLButtonElement>('[role=option]:not(:disabled)')];
	const show = async () => {
		open = true;
		await tick();
		root.querySelector('.list')?.scrollIntoView({ block: 'nearest' });
		(root.querySelector<HTMLElement>('[aria-selected=true]') ?? items()[0])?.focus();
	};
	const close = (back = true) => {
		open = false;
		if (back) button.focus();
	};
	const pick = (o: PickOption) => {
		close();
		if (o.value !== value) onpick(o.value);
	};
	const onkeydown = (e: KeyboardEvent) => {
		if (!open) return void (/^Arrow(Up|Down)$/.test(e.key) && (e.preventDefault(), show()));
		const all = items(), at = all.indexOf(document.activeElement as HTMLButtonElement);
		const next =
			e.key === 'ArrowDown' ? all[Math.min(at + 1, all.length - 1)]
			: e.key === 'ArrowUp' ? all[Math.max(at - 1, 0)]
			: e.key === 'Home' ? all[0]
			: e.key === 'End' ? all.at(-1)
			: /^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey ? [...all.slice(at + 1), ...all.slice(0, at + 1)].find((o) => o.textContent?.trim().toLowerCase().startsWith(e.key.toLowerCase()))
			: undefined;
		if (e.key === 'Escape') e.stopPropagation(), close();
		else if (!next) return;
		next?.focus();
		e.preventDefault();
	};
</script>

<svelte:window onpointerdown={(e) => open && !root.contains(e.target as Node) && close(false)} />

<div class="pick" role="presentation" bind:this={root} {onkeydown} onfocusout={(e) => open && e.relatedTarget && !root.contains(e.relatedTarget as Node) && close(false)}>
	{#if !quiet}<span class="label" aria-hidden="true">{label}</span>{/if}
	<button bind:this={button} class="field" type="button" aria-haspopup="listbox" aria-expanded={open} aria-label="{label}: {chosen?.label ?? ''}" onclick={() => (open ? close() : show())}>
		<span>{chosen?.label ?? ''}</span><ChevronDown size={14} />
	</button>
	{#if open}
		<div class="list" class:hinted role="listbox" aria-label={label}>
			{#each options as o, i (o.value)}
				{#if o.group && o.group !== options[i - 1]?.group}<p class="group">{o.group}</p>{/if}
				<button type="button" role="option" aria-selected={o.value === value} disabled={o.disabled} onclick={() => pick(o)}>
					{#if !hinted}<span class="tick">{o.value === value ? '✓' : ''}</span>{/if}
					<span class="name">{o.label}</span>{#if o.hint}<span class="hint">{o.hint}</span>{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.pick { position: relative; display: flex; flex-direction: column; gap: 0.25rem; }
	.label { color: var(--muted-color); }
	.field { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; text-align: left; }
	.field span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.field[aria-expanded='true'] { border-color: var(--secondary-color); }
	.list { position: absolute; z-index: 10; top: calc(100% + 0.25rem); left: 0; right: 0; max-height: 30rem; overflow-y: auto; scroll-margin: 0.75rem; padding: 0.35rem; border: 1px solid var(--secondary-color); border-radius: 0.375rem; background: var(--primary-color); }
	.list button { display: flex; align-items: baseline; gap: 0.5rem; width: 100%; padding: 0.3rem 0.45rem; border-radius: 0.25rem; color: var(--secondary-color); text-align: left; outline: none; }
	.list button:hover, .list button:focus { background: var(--tint-color); }
	.list button:disabled { opacity: 0.5; }
	.list [aria-selected='true'] { background: var(--tint-color); font-weight: 600; }
	.hinted .name { flex: none; font-weight: 600; }
	.hint { flex: 1; min-width: 0; color: var(--muted-color); font-size: 0.75rem; text-align: right; }
	.hinted [aria-selected='true'], .hinted [aria-selected='true']:hover, .hinted [aria-selected='true']:focus { background: var(--secondary-color); color: var(--primary-color); }
	.hinted [aria-selected='true'] .hint { color: inherit; font-weight: 400; opacity: 0.85; }
	.group { padding: 0.6rem 0.45rem 0.15rem; color: var(--muted-color); font-size: 0.75rem; font-weight: 600; }
	.group:first-child { padding-top: 0.2rem; }
	.tick { flex: none; width: 0.9rem; }
</style>
