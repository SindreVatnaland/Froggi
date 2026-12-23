<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();
	const select = (e: CustomEvent<CustomElement>) => dispatch('select', e.detail);

	const METRICS = [
		{ key: 'EdgeCancels', label: 'edge cancels', tip: 'Aerials that slid off an edge without landing lag' },
		{ key: 'EdgeCancelsSlow', label: 'slow edge cancels', tip: 'With some landing lag' },
		{ key: 'Edgeguards', label: 'edgeguards', tip: 'The opponent went off stage and never came back' },
		{ key: 'EdgeguardAttempts', label: 'edgeguard chances', tip: 'The opponent was hit off stage' },
		{ key: 'EdgeguardPercent', label: 'edgeguards, %', tip: undefined },
	] as const;

	const groups = ([false, true] as const).map((match) => ({
		title: match ? 'The whole set' : 'This game',
		items: (['Player1', 'Player2'] as const).flatMap((who) =>
			METRICS.map((m) => ({
				value: CustomElement[`${match ? 'PostGameMatch' : 'PostGame'}${who}${m.key}`],
				label: `${who.replace(/(\d)/, ' $1')} ${m.label}`,
				tip: m.tip,
			})),
		),
	}));
</script>

<div class="flex flex-col gap-2">
	{#each groups as g (g.title)}
		<p class="heading">{g.title}</p>
		{#each g.items as item (item.value)}
			<SelectOption description={item.tip} value={item.value} on:select={select}>{item.label}</SelectOption>
		{/each}
	{/each}
</div>
