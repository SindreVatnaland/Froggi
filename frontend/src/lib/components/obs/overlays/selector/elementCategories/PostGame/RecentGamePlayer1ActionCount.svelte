<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountAirDodge} {onselect}>Air dodges</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountDashDance} {onselect}>Dash dances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLedgeGrab} {onselect}>Ledge grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountRoll} {onselect}>Rolls</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountSpotDodge} {onselect}>Spot dodges</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWaveDash} {onselect}>Wavedashes</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWaveLand} {onselect}>Wavelands</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabTotal} {onselect}>Grabs, all tries</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabSuccess} {onselect}>Grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabSuccessPercent} {onselect}>Grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabFail} {onselect}>Missed grabs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGrabFailPercent} {onselect}>Missed grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechTotal} {onselect}>Ground tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechIn} {onselect}>Ground techs in</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechAway} {onselect}>Ground techs out</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechNeutral} {onselect}>Ground techs in place</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechSuccess} {onselect}>Ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechSuccessPercent} {onselect}>Ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechFail} {onselect}>Missed ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountGroundTechFailPercent} {onselect}>Missed ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechTotal} {onselect}>Wall tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechSuccess} {onselect}>Wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechSuccessPercent} {onselect}>Wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechFail} {onselect}>Missed wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountWallTechFailPercent} {onselect}>Missed wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelTotal} {onselect}>L-cancel chances</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelSuccess} {onselect}>L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelSuccessPercent} {onselect}>L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelFail} {onselect}>Missed L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountLCancelFailPercent} {onselect}>Missed L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowTotal} {onselect}>Throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowUp} {onselect}>Up throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowForward} {onselect}>Forward throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowBack} {onselect}>Back throws</SelectOption>
	<SelectOption value={CustomElement.PostGamePlayer1ActionCountThrowDown} {onselect}>Down throws</SelectOption>
</div>
