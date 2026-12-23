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
	value={VisibilityOption.PostGame2SummaryCompleted}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryCompleted]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryCurrentPlayerWin}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryCurrentPlayerWin]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer1Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer1Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer2Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer2Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame2SummaryPlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame2SummaryPlayer2Stock4]}
	on:select={select}
/>
