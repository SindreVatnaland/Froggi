<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption
		description="Player2 Number Of Dash Attack Executed"
		value={CustomElement.PostGamePlayer2AttackCountDash}
		{onselect}
	>
		Dash Attack Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Jab-1 Executed"
		value={CustomElement.PostGamePlayer2AttackCountJab}
		{onselect}
	>
		Jab-1 Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Jab-2 Executed"
		value={CustomElement.PostGamePlayer2AttackCountJab2}
		{onselect}
	>
		Jab-2 Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Jab-3 Executed"
		value={CustomElement.PostGamePlayer2AttackCountJab3}
		{onselect}
	>
		Jab-3 Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Multi Jabs Executed"
		value={CustomElement.PostGamePlayer2AttackCountJabMulti}
		{onselect}
	>
		Jab-Multi Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Back Air Executed"
		value={CustomElement.PostGamePlayer2AttackCountBair}
		{onselect}
	>
		Back Air Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Down Air Executed"
		value={CustomElement.PostGamePlayer2AttackCountDair}
		{onselect}
	>
		Down Air Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Forward Air Executed"
		value={CustomElement.PostGamePlayer2AttackCountFair}
		{onselect}
	>
		Forward Air Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Up Air Executed"
		value={CustomElement.PostGamePlayer2AttackCountUair}
		{onselect}
	>
		Up Air Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Neutral Air Executed"
		value={CustomElement.PostGamePlayer2AttackCountNair}
		{onselect}
	>
		Neutral Air Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Down Tilt Executed"
		value={CustomElement.PostGamePlayer2AttackCountDsmash}
		{onselect}
	>
		Down Smash Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Forward Smash Executed"
		value={CustomElement.PostGamePlayer2AttackCountFsmash}
		{onselect}
	>
		Forward Smash Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Up Smash Executed"
		value={CustomElement.PostGamePlayer2AttackCountUsmash}
		{onselect}
	>
		Up Smash Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Down Tilt Executed"
		value={CustomElement.PostGamePlayer2AttackCountDtilt}
		{onselect}
	>
		Down Tilt Count
	</SelectOption>
	<SelectOption
		description="Player2 Number Of Forward Tilt Executed"
		value={CustomElement.PostGamePlayer2AttackCountFtilt}
		{onselect}
	>
		Forward Tilt Count
	</SelectOption>

	<SelectOption
		description="Player2 Number Of Up Tilt Executed"
		value={CustomElement.PostGamePlayer2AttackCountUtilt}
		{onselect}
	>
		Up Tilt Count
	</SelectOption>
</div>
