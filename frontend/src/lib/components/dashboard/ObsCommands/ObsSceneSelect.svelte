<script lang="ts">
	import { CommandType } from '$lib/models/types/commandTypes';
	import { electronEmitter, obsConnection } from '$lib/utils/store.svelte';
	import { fly } from 'svelte/transition';

	const switchScene = (sceneName: string) => {
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SetCurrentProgramScene', {
			sceneName: sceneName,
		});
	};

	$: scenes = $obsConnection.scenes?.scenes.sort((a, b) =>
		a.sceneName.localeCompare(b.sceneName),
	);
</script>

<div class="choices">
	{#each scenes ?? [] as scene}
		<button
			class="choice"
			aria-pressed={$obsConnection.scenes?.currentProgramSceneName === scene.sceneName}
			in:fly={{ duration: 250, x: 150 }}
			on:click={() => switchScene(scene?.sceneName)}>{scene?.sceneName}</button
		>
	{/each}
</div>
