<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { VisibilityToggle, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';
	import { optionLabel } from '$lib/utils/optionLabel';
	import { cloneDeep } from 'lodash';
	import { createEventDispatcher } from 'svelte';
	import VisibilityCategorySelect from './visibilityCategories/VisibilityCategorySelect.svelte';

	/** When an element shows: every condition must hold. A condition can have several answers, one of them is enough. */
	export let conditions: SelectedVisibilityCondition[] = [];

	const dispatch = createEventDispatcher<{ update: SelectedVisibilityCondition[] }>();
	let open = false;
	let draft: SelectedVisibilityCondition[] = [];
	let at = 0;

	const answers = (condition: SelectedVisibilityCondition) =>
		Object.entries(condition ?? {}).filter(([, state]) => state).map(([name, state]) => (state === VisibilityToggle.False ? `not: ${optionLabel(name)}` : optionLabel(name)));
	const start = () => {
		draft = conditions.length ? cloneDeep(conditions) : [{} as SelectedVisibilityCondition];
		at = 0;
		open = true;
	};
	const add = () => {
		draft = [...draft, {} as SelectedVisibilityCondition];
		at = draft.length - 1;
	};
	const remove = () => {
		draft = draft.filter((_, i) => i !== at);
		at = Math.max(0, at - 1);
	};
	const save = () => {
		dispatch('update', draft.filter((condition) => answers(condition).length));
		open = false;
	};
</script>

<ul>
	{#each conditions as condition, i}<li>{i ? 'and ' : ''}{answers(condition).join(' or ')}</li>{:else}<li>Always</li>{/each}
</ul>
<button class="btn" on:click={start}>{conditions.length ? 'Change' : 'Add a condition'}</button>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(94vw, 54rem); height: 80vh">
		<p class="dialog-title">Shown when</p>
		<div class="choices">
			{#each draft as _, i}
				<button class="choice" aria-pressed={at === i} on:click={() => (at = i)}>{i ? 'and condition' : 'Condition'} {i + 1}</button>
			{/each}
			<button class="choice" on:click={add}>Add</button>
			{#if draft.length > 1}<button class="choice" on:click={remove}>Remove condition {at + 1}</button>{/if}
		</div>
		{#key at}{#if draft[at]}<VisibilityCategorySelect bind:selectedVisibilityOption={draft[at]} />{/if}{/key}
		<p class="note">{answers(draft[at]).join(' or ') || 'Click once for yes, twice for no. With several in one condition, any of them is enough.'}</p>
		<div class="dialog-actions">
			<button class="btn" on:click={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" on:click={save}>Save</button>
		</div>
	</div>
</Modal>

<style>
	ul { font-size: 0.8125rem; line-height: 1.45; overflow-wrap: anywhere; }
</style>
