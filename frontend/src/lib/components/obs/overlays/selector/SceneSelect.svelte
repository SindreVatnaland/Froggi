<script lang="ts">
	import { LiveStatsScene } from '$lib/models/enum';
	import { SCENE_NAMES } from '$lib/utils/flowProblems';
	import { electronEmitter, isAuthorized, statsScene } from '$lib/utils/store.svelte';
	import { tooltip } from 'svooltip';

	const WHEN: Record<LiveStatsScene, string> = {
		[LiveStatsScene.WaitingForDolphin]: 'Dolphin is not running',
		[LiveStatsScene.Menu]: 'Between games, in the menus',
		[LiveStatsScene.InGame]: 'While a game is played',
		[LiveStatsScene.PostGame]: 'After a game, while the set goes on',
		[LiveStatsScene.PostSet]: 'After the game that decides the set',
		[LiveStatsScene.RankChange]: 'After a ranked game that changed your rank',
		[LiveStatsScene.StrikePhase]: 'From the start of a set until the game starts',
	};

	/** Where the scenes are one line to swipe through, the current one is in the middle. */
	function center(node: HTMLElement, current: boolean) {
		const update = (current: boolean) => {
			const line = node.parentElement;
			if (current && line) line.scrollLeft = node.offsetLeft - line.offsetLeft - (line.clientWidth - node.offsetWidth) / 2;
		};
		update(current);
		return { update };
	}
</script>

<div class="choices">
	{#each Object.values(LiveStatsScene) as scene}
		<button
			class="choice"
			aria-pressed={$statsScene === scene}
			disabled={!$isAuthorized}
			use:center={$statsScene === scene}
			use:tooltip={{ content: WHEN[scene], placement: 'top', delay: [1000, 0], offset: 25 }}
			on:click={() => $electronEmitter.emit('LiveStatsSceneChange', scene)}>{SCENE_NAMES[scene]}</button
		>
	{/each}
</div>
