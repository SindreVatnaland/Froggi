<script lang="ts">
	import { CustomElement } from '$lib/models/constants/customElement';
	import SelectOption from '../../visibilityCategories/SelectVisibilityOption.svelte';

	let { onselect }: { onselect: (value: CustomElement) => void } = $props();
</script>

<div class="flex flex-col gap-2">
	<SelectOption
		description="Current Player Number Of Dash Attack Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountDash}
		{onselect}
	>
		Dash Attack Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Jab-1 Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountJab}
		{onselect}
	>
		Jab-1 Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Jab-2 Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountJab2}
		{onselect}
	>
		Jab-2 Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Jab-3 Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountJab3}
		{onselect}
	>
		Jab-3 Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Multi Jabs Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountJabMulti}
		{onselect}
	>
		Jab-Multi Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Back Air Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountBair}
		{onselect}
	>
		Back Air Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Down Air Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountDair}
		{onselect}
	>
		Down Air Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Forward Air Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountFair}
		{onselect}
	>
		Forward Air Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Up Air Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountUair}
		{onselect}
	>
		Up Air Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Neutral Air Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountNair}
		{onselect}
	>
		Neutral Air Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Down Smash Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountDsmash}
		{onselect}
	>
		Down Smash Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Forward Smash Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountFsmash}
		{onselect}
	>
		Forward Smash Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Up Smash Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountUsmash}
		{onselect}
	>
		Up Smash Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Down Tilt Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountDtilt}
		{onselect}
	>
		Down Tilt Count
	</SelectOption>
	<SelectOption
		description="Current Player Number Of Forward Tilt Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountFtilt}
		{onselect}
	>
		Forward Tilt Count
	</SelectOption>

	<SelectOption
		description="Current Player Number Of Up Tilt Executed"
		value={CustomElement.PostGameCurrentPlayerAttackCountUtilt}
		{onselect}
	>
		Up Tilt Count
	</SelectOption>
</div>
