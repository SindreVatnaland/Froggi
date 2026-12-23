<script lang="ts">
	import { CommandType } from '$lib/models/types/commandTypes';
	import { electronEmitter, obsConnection } from '$lib/utils/store.svelte';
	import { fly } from 'svelte/transition';

	const toggleItem = (sceneItemId: number, enabled: boolean) => {
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SetSceneItemEnabled', {
			sceneName: $obsConnection?.scenes?.currentProgramSceneName ?? '',
			sceneItemId: sceneItemId,
			sceneItemEnabled: enabled,
		});
	};
</script>

<div class="frame">
	{#each $obsConnection.items ?? [] as item, i}
		<label class="row" in:fly={{ duration: 250, x: 150, delay: i * 50 }}>
			<span class="grow">{item.sourceName}</span>
			<input
				type="checkbox"
				class="switch"
				bind:checked={item.sceneItemEnabled}
				on:change={() => toggleItem(item.sceneItemId, item.sceneItemEnabled)}
			/>
		</label>
	{/each}
</div>
