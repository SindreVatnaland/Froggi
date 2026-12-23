<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { SelectedAnimationTriggerCondition } from '$lib/models/types/animationOption';
	import type { ElementTrigger } from '$lib/models/types/overlay';
	import { ELEMENT_TRIGGER_WHEN, SELF, elementTriggerKey } from '$lib/utils/elementTriggers';
	import { optionLabel } from '$lib/utils/optionLabel';
	import { uniqBy } from 'lodash';
	import { X } from 'lucide-svelte';
	import { createEventDispatcher, setContext } from 'svelte';
	import { writable } from 'svelte/store';
	import AnimationTriggerCategorySelect from './animationTriggerCategories/AnimationTriggerCategorySelect.svelte';

	/** What makes one of the element's animations play. */
	export let selectedOption: SelectedAnimationTriggerCondition;
	export let elementTriggers: ElementTrigger[] = [];
	/** Triggers used by the element's other animations (named ones + elementTriggerKey): one animation each. */
	export let taken: Set<string> = new Set();
	/** Elements of the scene a trigger can watch ("self" first). */
	export let elements: { value: string; label: string }[] = [];

	const takenStore = writable(taken);
	$: takenStore.set(taken);
	setContext('animationTriggerTaken', takenStore);

	const dispatch = createEventDispatcher<{ update: { selectedOptions: SelectedAnimationTriggerCondition; elementTriggers: ElementTrigger[] } }>();
	let open = false;
	let draft = selectedOption;
	let draftTriggers: ElementTrigger[] = [];

	const words = (triggers: ElementTrigger[], options: SelectedAnimationTriggerCondition) => [
		...triggers.map(
			(t) =>
				`${elements.find((e) => e.value === t.source)?.label ?? 'A removed element'} ${ELEMENT_TRIGGER_WHEN.find((w) => w.value === t.when)?.label ?? t.when}`,
		),
		...Object.entries(options ?? {}).filter(([, on]) => on).map(([name]) => optionLabel(name)),
	];
	const start = () => {
		draft = { ...selectedOption };
		draftTriggers = elementTriggers.map((t) => ({ ...t }));
		open = true;
	};
	const save = () => {
		dispatch('update', { selectedOptions: draft, elementTriggers: uniqBy(draftTriggers, elementTriggerKey).filter((t) => !taken.has(elementTriggerKey(t))) });
		open = false;
	};
	$: repeated = (t: ElementTrigger, i: number) =>
		taken.has(elementTriggerKey(t)) || draftTriggers.findIndex((o) => elementTriggerKey(o) === elementTriggerKey(t)) < i;
	$: now = words(elementTriggers, selectedOption);
</script>

<p class="now">{now.length ? `Plays when: ${now.join(', or ')}` : 'Nothing plays it yet.'}</p>
<button class="btn" on:click={start}>{now.length ? 'Change when it plays' : 'Choose when it plays'}</button>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(94vw, 54rem); height: 80vh">
		<p class="dialog-title">Play the animation when</p>
		<div class="watched">
			{#each draftTriggers as trigger, i}
				<div class="line">
					<select class="field" aria-label="Element" bind:value={trigger.source}>
						{#each elements as { value, label } (value)}<option {value}>{label}</option>{/each}
					</select>
					<select class="field" aria-label="What happens" bind:value={trigger.when}>
						{#each ELEMENT_TRIGGER_WHEN as { value, label } (value)}<option {value}>{label}</option>{/each}
					</select>
					<button class="btn btn-icon" title="Remove" aria-label="Remove" on:click={() => (draftTriggers = draftTriggers.filter((_, j) => j !== i))}><X size={16} /></button>
				</div>
				{#if repeated(trigger, i)}
					<p class="note">Already used by {taken.has(elementTriggerKey(trigger)) ? 'another animation of this element' : 'this animation'}, so it is left out.</p>
				{/if}
			{/each}
			<button class="btn" on:click={() => (draftTriggers = [...draftTriggers, { source: SELF, when: 'change' }])}>
				{draftTriggers.length ? 'Watch another element' : 'Watch an element'}
			</button>
		</div>
		<AnimationTriggerCategorySelect bind:selectedOption={draft} />
		<p class="note">{words(draftTriggers, draft).join(', or ') || 'Any of them is enough. An element that only appears does not count.'}</p>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" on:click={save}>Save</button>
		</div>
	</div>
</Modal>

<style>
	.now { font-size: 0.8125rem; line-height: 1.45; overflow-wrap: anywhere; }
	.watched { display: flex; flex-direction: column; align-items: flex-start; gap: 0.5rem; }
	.line { display: flex; gap: 0.5rem; width: 100%; }
	.line .field:first-child { flex: 1; }
</style>
