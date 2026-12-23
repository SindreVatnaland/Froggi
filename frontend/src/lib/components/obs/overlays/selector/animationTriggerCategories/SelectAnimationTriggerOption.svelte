<script lang="ts">
	import { getContext } from 'svelte';
	import { readable, type Readable } from 'svelte/store';
	import { LEGACY_TRIGGERS } from '$lib/utils/elementTriggers';
	import { optionLabel } from '$lib/utils/optionLabel';
	import { VisibilityToggle, type AnimationTrigger } from '$lib/models/types/animationOption';
	import SelectVisibilityOption from '../visibilityCategories/SelectVisibilityOption.svelte';

	export let value: AnimationTrigger;
	export let description = '';
	export let selected: boolean = false;

	// Legacy "value changed" triggers (an element trigger does the same) only show where already used;
	// a trigger used by another animation of the element can't be picked here.
	const taken = getContext<Readable<Set<string>> | undefined>('animationTriggerTaken') ?? readable(new Set<string>());
	$: legacy = LEGACY_TRIGGERS.has(value);
	$: usedElsewhere = $taken.has(value) && !selected;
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
		on:select
	>
		<slot>{optionLabel(value)}</slot>{legacy ? ' (old)' : ''}
	</SelectVisibilityOption>
{/if}
