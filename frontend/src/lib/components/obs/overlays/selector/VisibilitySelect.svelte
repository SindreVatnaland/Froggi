<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import { VisibilityToggle, type SelectedVisibilityCondition } from '$lib/models/types/animationOption';
	import { midSentence, notLabel, optionLabel } from '$lib/utils/optionLabel';
	import { cloneDeep } from 'lodash';
	import { X } from 'lucide-svelte';
	import VisibilityCategorySelect from './visibilityCategories/VisibilityCategorySelect.svelte';

	/** When an element shows: every condition must hold. A condition can have several answers, one of them is enough. */
	interface Props {
		conditions?: SelectedVisibilityCondition[];
		onupdate: (conditions: SelectedVisibilityCondition[]) => void;
	}

	let { conditions = [], onupdate }: Props = $props();

	let open = $state(false);
	let draft: SelectedVisibilityCondition[] = $state([]);
	let at = $state(0);

	const answers = (condition: SelectedVisibilityCondition) =>
		Object.entries(condition ?? {}).filter(([, state]) => state).map(([name, state]) => (state === VisibilityToggle.False ? notLabel(name) : optionLabel(name)));
	/** What it asks for, in words; the second one goes on after "and". */
	const words = (condition: SelectedVisibilityCondition, i: number) => answers(condition).map((answer, n) => (i || n ? midSentence(answer) : answer)).join(' or ');
	const start = () => {
		draft = conditions.length ? cloneDeep(conditions) : [{} as SelectedVisibilityCondition];
		at = 0;
		open = true;
	};
	const add = () => {
		draft = [...draft, {} as SelectedVisibilityCondition];
		at = draft.length - 1;
	};
	const remove = (gone: number) => {
		const left = draft.filter((_, i) => i !== gone);
		draft = left.length ? left : [{} as SelectedVisibilityCondition];
		at = Math.min(at > gone ? at - 1 : at, draft.length - 1);
	};
	const save = () => {
		onupdate(draft.filter((condition) => answers(condition).length));
		open = false;
	};
</script>

<ul>
	{#each conditions as condition, i}<li>{i ? 'and ' : ''}{words(condition, i)}</li>{:else}<li>Always</li>{/each}
</ul>
<button class="btn" onclick={start}>{conditions.length ? 'Change' : 'Add a condition'}</button>

<Modal {open} onclose={() => (open = false)}>
	<div class="dialog" style="width: min(94vw, 54rem); height: 80vh">
		<p class="dialog-title">Shown when</p>
		<div class="conditions">
			{#each draft as condition, i (condition)}
				<div class="condition" class:on={at === i}>
					<button class="words" aria-pressed={at === i} onclick={() => (at = i)}>{i ? 'and ' : ''}{words(condition, i) || (i ? 'pick below' : 'Always. Pick below to change it')}</button>
					{#if draft.length > 1 || answers(condition).length}<button class="x" aria-label="Remove {words(condition, 0) || 'the empty condition'}" title="Remove" onclick={() => remove(i)}><X size={14} /></button>{/if}
				</div>
			{/each}
			<button class="btn" disabled={draft.some((condition) => !answers(condition).length)} onclick={add}>Add a condition</button>
		</div>
		{#key draft[at]}{#if draft[at]}<VisibilityCategorySelect bind:selectedVisibilityOption={draft[at]} />{/if}{/key}
		<p class="note">Click once for yes, twice for no. One of a condition's answers is enough.</p>
		<div class="dialog-actions">
			<button class="btn" onclick={() => (open = false)}>Cancel</button>
			<button class="btn btn-main" onclick={save}>Save</button>
		</div>
	</div>
</Modal>

<style>
	ul { font-size: 0.8125rem; line-height: 1.45; overflow-wrap: anywhere; }
	.conditions { display: flex; flex: none; flex-direction: column; gap: 0.375rem; max-height: 30vh; overflow-y: auto; }
	.conditions > .btn { align-self: flex-start; flex: none; }
	.condition { display: flex; flex: none; align-items: stretch; border: 1px solid var(--line-color); border-radius: 0.25rem; font-size: 0.8125rem; }
	.condition.on { border-color: var(--secondary-color); background-color: var(--tint-color); font-weight: 600; }
	.words { flex: 1; min-width: 0; padding: 0.375rem 0.75rem; text-align: left; overflow-wrap: anywhere; }
	.x { display: grid; flex: none; place-items: center; width: 2.25rem; border-left: 1px solid var(--line-color); }
	.words:hover, .x:hover { background-color: var(--tint-color); }
</style>
