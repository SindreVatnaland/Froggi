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
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountAirDodge} on:select={select}>Air dodges</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountDashDance} on:select={select}>Dash dances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLedgeGrab} on:select={select}>Ledge grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountRoll} on:select={select}>Rolls</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountSpotDodge} on:select={select}>Spot dodges</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWaveDash} on:select={select}>Wavedashes</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWaveLand} on:select={select}>Wavelands</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabTotal} on:select={select}>Grabs, all tries</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabSuccess} on:select={select}>Grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabSuccessPercent} on:select={select}>Grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabFail} on:select={select}>Missed grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabFailPercent} on:select={select}>Missed grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechTotal} on:select={select}>Ground tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechIn} on:select={select}>Ground techs in</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechAway} on:select={select}>Ground techs out</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechNeutral} on:select={select}>Ground techs in place</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechSuccess} on:select={select}>Ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechSuccessPercent} on:select={select}>Ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechFail} on:select={select}>Missed ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechFailPercent} on:select={select}>Missed ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechTotal} on:select={select}>Wall tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechSuccess} on:select={select}>Wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechSuccessPercent} on:select={select}>Wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechFail} on:select={select}>Missed wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechFailPercent} on:select={select}>Missed wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelTotal} on:select={select}>L-cancel chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelSuccess} on:select={select}>L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelSuccessPercent} on:select={select}>L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelFail} on:select={select}>Missed L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelFailPercent} on:select={select}>Missed L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowTotal} on:select={select}>Throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowUp} on:select={select}>Up throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowForward} on:select={select}>Forward throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowBack} on:select={select}>Back throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowDown} on:select={select}>Down throws</SelectOption>
</div>
