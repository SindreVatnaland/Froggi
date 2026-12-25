<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.InGamePlayer1ActionStateName} description="What the character is doing" {onselect}>State name</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ActionStateId} description="The number Melee uses for it" {onselect}>State ID</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1InvincibilityState} description="Invincible, Intangible or nothing" {onselect}>Invincibility</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsAirborne} {onselect}>Airborne</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsShielding} {onselect}>Shielding</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInHitstun} {onselect}>In hitstun</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInHitlag} {onselect}>In hitlag</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsOnLedge} {onselect}>On ledge</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsGrabbed} {onselect}>Grabbed</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsInTech} {onselect}>In tech</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsWavedashLanding} description="A wavedash or an air dodge that lands" {onselect}>Special landing</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1IsAirdodging} {onselect}>Air dodging</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1JumpsRemaining} {onselect}>Jumps left</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1ShieldSize} {onselect}>Shield size</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1LCancel} description="✓ or ✗ after a landing" {onselect}>L-cancel</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1StateCategory} description="Jumping, attacking, in hitstun and so on" {onselect}>State in one word</SelectOption>
	<SelectOption value={CustomElement.InGamePlayer1Technique} description="The last one Froggi saw, for 3 seconds" {onselect}>Technique</SelectOption>
</div>
