<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption
		description="Current Player Number Of Air Dodges Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountAirDodge}
		{onselect}
	>
		Air Dodge Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Dash Dances Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountDashDance}
		{onselect}
	>
		Dash Dance Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Ledge Grabs"
		value={CustomElement.PostGameCurrentPlayerActionCountLedgeGrab}
		{onselect}
	>
		Ledge Grab Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Rolls Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountRoll}
		{onselect}
	>
		Roll Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Spot Dodges Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountSpotDodge}
		{onselect}
	>
		Spot Dodge Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Wave Dashes Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountWaveDash}
		{onselect}
	>
		Wave Dash Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Wave Lands Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountWaveLand}
		{onselect}
	>
		Wave Land Count
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Grabs Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountGrabTotal}
		{onselect}
	>
		Grab Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful Grabs Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountGrabSuccess}
		{onselect}
	>
		Grab Success Count
	</SelectOption>
	<SelectOption
		description="Current Player Percentage Of Successful Grabs Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountGrabSuccessPercent}
		{onselect}
	>
		Grab Success Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed Grabs Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountGrabFail}
		{onselect}
	>
		Grab Fail Count
	</SelectOption>
	<SelectOption
		description="Current Player Percentage Of Failed Grabs Executed"
		value={CustomElement.PostGameCurrentPlayerActionCountGrabFailPercent}
		{onselect}
	>
		Grab Fail Percent
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Ground Tech Situations"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechTotal}
		{onselect}
	>
		Ground Tech Attempt Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Ground Techs In"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechIn}
		{onselect}
	>
		Ground Tech In Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Ground Techs Out"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechAway}
		{onselect}
	>
		Ground Tech Out Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Ground Techs Neutral"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechNeutral}
		{onselect}
	>
		Ground Tech Neutral Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful Ground Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechSuccess}
		{onselect}
	>
		Ground Tech Success Count
	</SelectOption>
	<SelectOption
		description="Current Player Percent Of Ground Techs Success"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechSuccessPercent}
		{onselect}
	>
		Ground Tech Success Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed Ground Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechFail}
		{onselect}
	>
		Ground Tech Fail Count
	</SelectOption>
	<SelectOption
		description="Current Player Percent Of Failed Ground Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountGroundTechFailPercent}
		{onselect}
	>
		Ground Tech Fail Percent
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Potential Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechTotal}
		{onselect}
	>
		Wall Tech Attempt Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechSuccess}
		{onselect}
	>
		Successful Wall Tech Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechSuccessPercent}
		{onselect}
	>
		Successful Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechFail}
		{onselect}
	>
		Failed Wall Tech Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechFailPercent}
		{onselect}
	>
		Failed Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed Wall Techs"
		value={CustomElement.PostGameCurrentPlayerActionCountWallTechFailPercent}
		{onselect}
	>
		Failed Wall Tech Percent
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Potential L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelTotal}
		{onselect}
	>
		L-Cancel Attempt Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelSuccess}
		{onselect}
	>
		Successful L-Cancel Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Successful L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelSuccessPercent}
		{onselect}
	>
		Successful L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelFail}
		{onselect}
	>
		Failed L-Cancel Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelFailPercent}
		{onselect}
	>
		Failed L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Failed L-Cancels"
		value={CustomElement.PostGameCurrentPlayerActionCountLCancelFailPercent}
		{onselect}
	>
		Failed L-Cancel Percent
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Throws"
		value={CustomElement.PostGameCurrentPlayerActionCountThrowTotal}
		{onselect}
	>
		Throw Count
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Up-Throws"
		value={CustomElement.PostGameCurrentPlayerActionCountThrowUp}
		{onselect}
	>
		Up-Throw Count
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Forward-Throws"
		value={CustomElement.PostGameCurrentPlayerActionCountThrowForward}
		{onselect}
	>
		Forward-Throw Count
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Back-Throws"
		value={CustomElement.PostGameCurrentPlayerActionCountThrowBack}
		{onselect}
	>
		Back-Throw Count
	</SelectOption>
	<SelectOption
		description="Current Player Total Number Of Down-Throws"
		value={CustomElement.PostGameCurrentPlayerActionCountThrowDown}
		{onselect}
	>
		Down-Throw Count
	</SelectOption>
</div>
