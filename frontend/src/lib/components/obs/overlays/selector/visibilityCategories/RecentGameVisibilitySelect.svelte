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
	value={VisibilityOption.PostGameCurrentPlayerWin}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGameCurrentPlayerWin]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Win}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Win]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer1Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer1Stock4]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock1}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock1]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock2}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock2]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock3}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock3]}
	on:select={select}
/>
<SelectOption
	value={VisibilityOption.PostGamePlayer2Stock4}
	bind:selected={selectedVisibilityOption[VisibilityOption.PostGamePlayer2Stock4]}
	on:select={select}
/>
