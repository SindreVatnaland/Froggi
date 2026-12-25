<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption
		description="Player2 Number Of Air Dodges Executed"
		value={CustomElement.PostGamePlayer2ActionCountAirDodge}
		{onselect}
	>
		Air Dodge Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Dash Dances Executed"
		value={CustomElement.PostGamePlayer2ActionCountDashDance}
		{onselect}
	>
		Dash Dance Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Ledge Grabs"
		value={CustomElement.PostGamePlayer2ActionCountLedgeGrab}
		{onselect}
	>
		Ledge Grab Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Rolls Executed"
		value={CustomElement.PostGamePlayer2ActionCountRoll}
		{onselect}
	>
		Roll Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Spot Dodges Executed"
		value={CustomElement.PostGamePlayer2ActionCountSpotDodge}
		{onselect}
	>
		Spot Dodge Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Wave Dashes Executed"
		value={CustomElement.PostGamePlayer2ActionCountWaveDash}
		{onselect}
	>
		Wave Dash Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Wave Lands Executed"
		value={CustomElement.PostGamePlayer2ActionCountWaveLand}
		{onselect}
	>
		Wave Land Count
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Grabs Executed"
		value={CustomElement.PostGamePlayer2ActionCountGrabTotal}
		{onselect}
	>
		Grab Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful Grabs Executed"
		value={CustomElement.PostGamePlayer2ActionCountGrabSuccess}
		{onselect}
	>
		Grab Success Count
	</SelectOption>
	<SelectOption
		description="Player2 Percentage Of Successful Grabs Executed"
		value={CustomElement.PostGamePlayer2ActionCountGrabSuccessPercent}
		{onselect}
	>
		Grab Success Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed Grabs Executed"
		value={CustomElement.PostGamePlayer2ActionCountGrabFail}
		{onselect}
	>
		Grab Fail Count
	</SelectOption>
	<SelectOption
		description="Player2 Percentage Of Failed Grabs Executed"
		value={CustomElement.PostGamePlayer2ActionCountGrabFailPercent}
		{onselect}
	>
		Grab Fail Percent
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Ground Tech Situations"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechTotal}
		{onselect}
	>
		Ground Tech Attempt Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Ground Techs In"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechIn}
		{onselect}
	>
		Ground Tech In Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Ground Techs Out"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechAway}
		{onselect}
	>
		Ground Tech Out Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Ground Techs Neutral"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechNeutral}
		{onselect}
	>
		Ground Tech Neutral Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful Ground Techs"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechSuccess}
		{onselect}
	>
		Ground Tech Success Count
	</SelectOption>
	<SelectOption
		description="Player2 Percent Of Ground Techs Success"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechSuccessPercent}
		{onselect}
	>
		Ground Tech Success Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed Ground Techs"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechFail}
		{onselect}
	>
		Ground Tech Fail Count
	</SelectOption>
	<SelectOption
		description="Player2 Percent Of Failed Ground Techs"
		value={CustomElement.PostGamePlayer2ActionCountGroundTechFailPercent}
		{onselect}
	>
		Ground Tech Fail Percent
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Potential Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechTotal}
		{onselect}
	>
		Wall Tech Attempt Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechSuccess}
		{onselect}
	>
		Successful Wall Tech Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechSuccessPercent}
		{onselect}
	>
		Successful Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechFail}
		{onselect}
	>
		Failed Wall Tech Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechFailPercent}
		{onselect}
	>
		Failed Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed Wall Techs"
		value={CustomElement.PostGamePlayer2ActionCountWallTechFailPercent}
		{onselect}
	>
		Failed Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Potential L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelTotal}
		{onselect}
	>
		L-Cancel Attempt Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelSuccess}
		{onselect}
	>
		Successful L-Cancel Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Successful L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelSuccessPercent}
		{onselect}
	>
		Successful L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelFail}
		{onselect}
	>
		Failed L-Cancel Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelFailPercent}
		{onselect}
	>
		Failed L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Failed L-Cancels"
		value={CustomElement.PostGamePlayer2ActionCountLCancelFailPercent}
		{onselect}
	>
		Failed L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Throws"
		value={CustomElement.PostGamePlayer2ActionCountThrowTotal}
		{onselect}
	>
		Throw Count
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Up-Throws"
		value={CustomElement.PostGamePlayer2ActionCountThrowUp}
		{onselect}
	>
		Up-Throw Count
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Forward-Throws"
		value={CustomElement.PostGamePlayer2ActionCountThrowForward}
		{onselect}
	>
		Forward-Throw Count
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Back-Throws"
		value={CustomElement.PostGamePlayer2ActionCountThrowBack}
		{onselect}
	>
		Back-Throw Count
	</SelectOption>
	<SelectOption
		description="Player2 Total Number Of Down-Throws"
		value={CustomElement.PostGamePlayer2ActionCountThrowDown}
		{onselect}
	>
		Down-Throw Count
	</SelectOption>
</div>
