<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import SelectOption from './SelectVisibilityOption.svelte';
	import {
		VisibilityOption,
		type SelectedVisibilityCondition,
	} from '$lib/models/types/animationOption';

	export let selectedVisibilityOption: SelectedVisibilityCondition;
	const dispatch = createEventDispatcher();

	function select(event: CustomEvent<VisibilityOption>) {
		dispatch('select', event.detail);
	}
</script>

<SelectOption
	value={VisibilityOption.PostGame1SummaryCompleted}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryCompleted]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryCurrentPlayerWin}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryCurrentPlayerWin]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer1Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer1Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer2Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer2Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame1SummaryPlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame1SummaryPlayer2Stock4]}
	on:select={select}
/>
