<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();
	const select = (e: CustomEvent<CustomElement>) => dispatch('select', e.detail);

	// In singles a team is that one player.
	const METRICS = [
		{ key: 'Damage', label: 'damage dealt', tip: 'Without hits on the teammate' },
		{ key: 'Kos', label: 'KOs', tip: 'For whoever hit last' },
		{ key: 'AvgKoPercent', label: 'average KO %', tip: 'How high opponents were when KO\'d' },
		{ key: 'AvgDeathPercent', label: 'average death %', tip: 'With self-destructs' },
	] as const;

	const groups: { title: string; items: { value: CustomElement; label: string; tip?: string }[] }[] = [
		{
			title: 'Teams',
			items: [
				{ value: CustomElement.Team1Name, label: 'Team 1 name' },
				{ value: CustomElement.Team2Name, label: 'Team 2 name' },
				{ value: CustomElement.Team1Stocks, label: 'Team 1 stocks left' },
				{ value: CustomElement.Team2Stocks, label: 'Team 2 stocks left' },
				{ value: CustomElement.CurrentPlayerTeamName, label: "Your team's name" },
				{ value: CustomElement.OpponentTeamName, label: "The other team's name" },
				{ value: CustomElement.CurrentPlayerTeamStocks, label: "Your team's stocks left" },
				{ value: CustomElement.OpponentTeamStocks, label: "The other team's stocks left" },
			],
		},
		{
			title: 'Ports',
			items: [
				{ value: CustomElement.Player1Port, label: 'Player 1 port', tip: 'P1 to P4' },
				{ value: CustomElement.Player2Port, label: 'Player 2 port', tip: 'P1 to P4' },
			],
		},
		...([false, true] as const).map((match) => ({
			title: match ? 'The whole set' : 'This game',
			items: (['Player1', 'Player2', 'Team1', 'Team2'] as const).flatMap((who) =>
				METRICS.map((m) => ({
					value: CustomElement[`${match ? 'LiveMatch' : 'Live'}${who}${m.key}`],
					label: `${who.replace(/(\d)/, ' $1')} ${m.label}`,
					tip: m.tip,
				})),
			),
		})),
	];
</script>

<div class="flex flex-col gap-2">
	{#each groups as g (g.title)}
		<p class="heading">{g.title}</p>
		{#each g.items as item (item.value)}
			<SelectOption description={item.tip} value={item.value} on:select={select}>{item.label}</SelectOption>
		{/each}
	{/each}
</div>
