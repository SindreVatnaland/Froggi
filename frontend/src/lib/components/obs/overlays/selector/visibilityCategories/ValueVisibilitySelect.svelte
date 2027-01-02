<script lang="ts">
	import { VisibilityToggle, type SelectedVisibilityCondition, type VisibilityOption } from '$lib/models/types/animationOption';
	import { READY_MADE, readyMade, showValue } from '$lib/utils/flowLabels';
	import { sharedName } from '$lib/utils/sharedValues';
	import { sharedValues } from '$lib/utils/store.svelte';
	import { VALUE_CHECKS, valueCondition, valueOption, type ValueCheck, type ValueCondition } from '$lib/utils/valueConditions';
	import { truncate } from 'lodash';
	import SelectVisibilityOption from './SelectVisibilityOption.svelte';

	/** Conditions on the person's values: a click takes one as it is now, the next ones are no and off. The line under it says how it is compared. `onlyChosen`: the ones this condition has. */
	interface Props {
		selectedVisibilityOption: SelectedVisibilityCondition;
		onlyChosen?: boolean;
	}

	let { selectedVisibilityOption, onlyChosen = false }: Props = $props();

	const entries = $derived(Object.entries(selectedVisibilityOption).flatMap(([option, state], at) => {
		const condition = state ? valueCondition(option) : undefined;
		return condition ? [{ ...condition, at, state }] : [];
	}));
	const rows = $derived.by(() => {
		const own = Object.entries($sharedValues.own).map(([name, value]) => ({ key: `shared.${name}`, name: sharedName(`shared.${name}`), value: value as unknown, empty: '' }));
		const ready = readyMade($sharedValues.me).rows.map(({ key, label, value, empty = '' }) => ({ key, name: label, value, empty }));
		const gone = [...new Set(entries.map(({ key }) => key))].filter((key) => ![...own, ...ready].some((row) => row.key === key)).map((key) => ({ key, name: sharedName(key), value: null as unknown, empty: '' }));
		return [[...gone, ...own], ready].map((list) => list.filter(({ key }) => !onlyChosen || entries.some((entry) => entry.key === key)));
	});

	/** Every name again, in the same order: an object can't rename one. */
	const replace = (at: number | undefined, option?: string) => {
		const now = Object.entries(selectedVisibilityOption), mine = selectedVisibilityOption as Record<string, VisibilityToggle>;
		for (const [name] of now) delete mine[name];
		now.forEach(([name, state], i) => { if (i !== at) mine[name] = state; else if (option) mine[option] = state; });
		if (at === undefined && option) mine[option] = VisibilityToggle.True;
	};
	const change = (entry: ValueCondition & { at: number }, next: Partial<ValueCondition>) => replace(entry.at, valueOption({ key: entry.key, check: entry.check, other: entry.other, ...next }));
	const toggle = (key: string, value: unknown) => {
		const chosen = entries.filter((entry) => entry.key === key);
		if (chosen.some(({ state }) => state === VisibilityToggle.True)) for (const entry of chosen) (selectedVisibilityOption as Record<string, VisibilityToggle>)[valueOption(entry)] = VisibilityToggle.False;
		else if (chosen.length) chosen.reverse().forEach(({ at }) => replace(at));
		else replace(undefined, valueOption({ key, check: value === null || value === '' ? 'is empty' : '==', other: String(value ?? '') }));
	};
</script>

{#each rows as list, part}
	{#if !onlyChosen && part}<p class="heading">{READY_MADE}</p>{/if}
	{#each list as { key, name, value, empty } (key)}
		{@const chosen = entries.filter((entry) => entry.key === key)}
		<div class="value">
			<SelectVisibilityOption value={key as VisibilityOption} selected={chosen.length ? chosen[0].state : undefined} description={value === null && empty ? empty : `Now: ${truncate(showValue(value), { length: 80, omission: '…' })}`} onselect={() => toggle(key, value)}>{name}</SelectVisibilityOption>
			{#each chosen as entry, n (n)}
				<div class="check value-check">
					<select class="field" aria-label="{name}, check" value={entry.check} onchange={(e) => change(entry, { check: e.currentTarget.value as ValueCheck })}>
						{#each Object.entries(VALUE_CHECKS) as [check, words]}<option value={check}>{words}</option>{/each}
					</select>
					{#if entry.check !== 'is empty'}<input class="field" aria-label="{name}, compared with" placeholder="What to compare with" maxlength="200" value={entry.other} oninput={(e) => change(entry, { other: e.currentTarget.value })} />{/if}
				</div>
			{/each}
		</div>
	{:else}
		{#if !onlyChosen && !part}<p class="note">Your own values are added under Stream, Automation, Values.</p>{/if}
	{/each}
{/each}

<style>
	.value { display: contents; }
	.check { display: flex; flex-wrap: wrap; gap: 0.5rem; padding-left: 0.75rem; }
	.check select { flex: none; width: auto; }
	.check input { flex: 1; min-width: 9rem; }
	:global(.option[hidden] ~ .value-check) { display: none; }
</style>
