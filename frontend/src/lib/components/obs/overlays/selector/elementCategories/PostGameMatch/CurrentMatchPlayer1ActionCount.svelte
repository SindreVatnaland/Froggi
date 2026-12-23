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
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountAirDodge} on:select={select}>Air dodges</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountDashDance} on:select={select}>Dash dances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLedgeGrab} on:select={select}>Ledge grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountRoll} on:select={select}>Rolls</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountSpotDodge} on:select={select}>Spot dodges</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWaveDash} on:select={select}>Wavedashes</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWaveLand} on:select={select}>Wavelands</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabTotal} on:select={select}>Grabs, all tries</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabSuccess} on:select={select}>Grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabSuccessPercent} on:select={select}>Grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabFail} on:select={select}>Missed grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabFailPercent} on:select={select}>Missed grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechTotal} on:select={select}>Ground tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechIn} on:select={select}>Ground techs in</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechAway} on:select={select}>Ground techs out</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechNeutral} on:select={select}>Ground techs in place</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechSuccess} on:select={select}>Ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechSuccessPercent} on:select={select}>Ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechFail} on:select={select}>Missed ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechFailPercent} on:select={select}>Missed ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechTotal} on:select={select}>Wall tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechSuccess} on:select={select}>Wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechSuccessPercent} on:select={select}>Wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechFail} on:select={select}>Missed wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechFailPercent} on:select={select}>Missed wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelTotal} on:select={select}>L-cancel chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelSuccess} on:select={select}>L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelSuccessPercent} on:select={select}>L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelFail} on:select={select}>Missed L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelFailPercent} on:select={select}>Missed L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowTotal} on:select={select}>Throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowUp} on:select={select}>Up throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowForward} on:select={select}>Forward throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowBack} on:select={select}>Back throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowDown} on:select={select}>Down throws</SelectOption>
</div>
