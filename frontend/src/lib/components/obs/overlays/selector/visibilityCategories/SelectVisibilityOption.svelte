<script lang="ts">
	import { VisibilityToggle } from '$lib/models/types/animationOption';
	import { optionLabel } from '$lib/utils/optionLabel';

	/** One thing to pick: an element, a condition (yes, no, off) or a trigger. Conditions and triggers have their own names. */
	interface Props {
		value: any;
		description?: string;
		selected?: VisibilityToggle;
		disabled?: boolean;
		yes?: string;
		children?: import('svelte').Snippet;
		onselect: (value: any) => void;
	}

	let {
		value,
		description = '',
		selected = VisibilityToggle.Disabled,
		disabled = false,
		yes = 'Yes',
		children,
		onselect
	}: Props = $props();
</script>

<button class="option" data-value={value} aria-pressed={!!selected} {disabled} onclick={() => onselect(value)}>
	<span class="grow"><b>{#if children}{@render children()}{:else}{optionLabel(value)}{/if}</b>{#if description}<span class="note">{description}</span>{/if}</span>
	{#if selected}<span class="tag" class:yes={selected === VisibilityToggle.True}>{selected === VisibilityToggle.True ? yes : 'No'}</span>{/if}
</button>

<style>
	.option { display: flex; flex: none; align-items: center; gap: 0.75rem; width: 100%; padding: 0.4375rem 0.75rem; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; line-height: 1.35; text-align: left; }
	.option:hover:not(:disabled) { background-color: var(--tint-color); }
	.option[aria-pressed='true'] { border-color: var(--secondary-color); }
	.option:disabled { opacity: 0.45; }
	.grow { flex: 1; min-width: 0; }
	b { display: block; font-weight: 600; }
	.tag { border-color: var(--secondary-color); color: var(--secondary-color); font-weight: 600; }
	.yes { background-color: var(--secondary-color); color: var(--primary-color); }
</style>
