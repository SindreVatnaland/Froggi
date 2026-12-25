<script lang="ts">
	import { getContext } from 'svelte';
	import { readable, type Readable } from 'svelte/store';
	import { LEGACY_TRIGGERS } from '$lib/utils/elementTriggers';
	import { optionLabel } from '$lib/utils/optionLabel';
	import { VisibilityToggle, type AnimationTrigger } from '$lib/models/types/animationOption';
	import SelectVisibilityOption from '../visibilityCategories/SelectVisibilityOption.svelte';

	interface Props {
		value: AnimationTrigger;
		description?: string;
		selected?: boolean;
		children?: import('svelte').Snippet;
		onselect: (value: AnimationTrigger) => void;
	}

	let {
		value,
		description = '',
		selected = false,
		children,
		onselect
	}: Props = $props();

	// Legacy "value changed" triggers (an element trigger does the same) only show where already used;
	// a trigger used by another animation of the element can't be picked here.
	const taken = getContext<Readable<Set<string>> | undefined>('animationTriggerTaken') ?? readable(new Set<string>());
	let legacy = $derived(LEGACY_TRIGGERS.has(value));
	let usedElsewhere = $derived($taken.has(value) && !selected);
</script>

{#if !legacy || selected}
	<SelectVisibilityOption
		{value}
		yes="On"
		selected={selected ? VisibilityToggle.True : VisibilityToggle.Disabled}
		disabled={usedElsewhere}
		description={usedElsewhere
			? 'Plays another animation of this element'
			: legacy
			? 'Watch an element instead, and turn this one off'
			: description}
		{onselect}
	>
		{#if children}{@render children()}{:else}{optionLabel(value)}{/if}{legacy ? ' (old)' : ''}
	</SelectVisibilityOption>
{/if}
