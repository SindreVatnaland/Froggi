<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import { createEventDispatcher } from 'svelte';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	const dispatch = createEventDispatcher();

	function select(customElement: CustomEvent<CustomElement>) {
		dispatch('select', customElement.detail);
	}
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ActionStateName} description="What the character is doing" on:select={select}>State name</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ActionStateId} description="The number Melee uses for it" on:select={select}>State ID</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1InvincibilityState} description="Invincible, Intangible or nothing" on:select={select}>Invincibility</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsAirborne} on:select={select}>Airborne</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsShielding} on:select={select}>Shielding</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInHitstun} on:select={select}>In hitstun</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInHitlag} on:select={select}>In hitlag</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsOnLedge} on:select={select}>On ledge</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsGrabbed} on:select={select}>Grabbed</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInTech} on:select={select}>In tech</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsWavedashLanding} description="A wavedash or an air dodge that lands" on:select={select}>Special landing</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsAirdodging} on:select={select}>Air dodging</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1JumpsRemaining} on:select={select}>Jumps left</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ShieldSize} on:select={select}>Shield size</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1LCancel} description="✓ or ✗ after a landing" on:select={select}>L-cancel</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1StateCategory} description="Jumping, attacking, in hitstun and so on" on:select={select}>State in one word</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1Technique} description="The last one Froggi saw, for 3 seconds" on:select={select}>Technique</SelectOption>
</div>
