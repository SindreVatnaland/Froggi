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
	value={VisibilityOption.PostGame5SummaryCompleted}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryCompleted]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryCurrentPlayerWin}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryCurrentPlayerWin]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer1Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer1Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer2Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer2Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGame5SummaryPlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGame5SummaryPlayer2Stock4]}
	on:select={select}
/>
