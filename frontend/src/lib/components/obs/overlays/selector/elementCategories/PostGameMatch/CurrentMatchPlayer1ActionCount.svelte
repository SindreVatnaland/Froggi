<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountAirDodge} {onselect}>Air dodges</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountDashDance} {onselect}>Dash dances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLedgeGrab} {onselect}>Ledge grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountRoll} {onselect}>Rolls</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountSpotDodge} {onselect}>Spot dodges</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWaveDash} {onselect}>Wavedashes</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWaveLand} {onselect}>Wavelands</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabTotal} {onselect}>Grabs, all tries</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabSuccess} {onselect}>Grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabSuccessPercent} {onselect}>Grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabFail} {onselect}>Missed grabs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGrabFailPercent} {onselect}>Missed grabs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechTotal} {onselect}>Ground tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechIn} {onselect}>Ground techs in</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechAway} {onselect}>Ground techs out</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechNeutral} {onselect}>Ground techs in place</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechSuccess} {onselect}>Ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechSuccessPercent} {onselect}>Ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechFail} {onselect}>Missed ground techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountGroundTechFailPercent} {onselect}>Missed ground techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechTotal} {onselect}>Wall tech chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechSuccess} {onselect}>Wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechSuccessPercent} {onselect}>Wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechFail} {onselect}>Missed wall techs</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountWallTechFailPercent} {onselect}>Missed wall techs, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelTotal} {onselect}>L-cancel chances</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelSuccess} {onselect}>L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelSuccessPercent} {onselect}>L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelFail} {onselect}>Missed L-cancels</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountLCancelFailPercent} {onselect}>Missed L-cancels, %</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowTotal} {onselect}>Throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowUp} {onselect}>Up throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowForward} {onselect}>Forward throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowBack} {onselect}>Back throws</SelectOption>
	<SelectOption value={CustomElement.PostGameMatchPlayer1ActionCountThrowDown} {onselect}>Down throws</SelectOption>
</div>
