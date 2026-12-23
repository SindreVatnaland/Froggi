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
	value={VisibilityOption.PostGame3SummaryCompleted}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryCompleted]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryCurrentPlayerWin}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryCurrentPlayerWin]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer1Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer1Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer2Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer2Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame3SummaryPlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame3SummaryPlayer2Stock4]}
	on:select={select}
/>
