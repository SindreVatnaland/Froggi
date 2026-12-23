<script lang="ts">
	import SceneSelect from '$lib/components/obs/overlays/selector/SceneSelect.svelte';
	import ObsSceneSelect from '$lib/components/dashboard/ObsCommands/ObsSceneSelect.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import ObsItemControl from '../ObsCommands/ObsItemControl.svelte';
	import ObsVolumeControl from '../ObsCommands/ObsVolumeControl.svelte';
	import ToggleControllerCommand from '../ObsCommands/ToggleControllerCommand.svelte';
	import ToggleSceneSwitchCommand from '../ObsCommands/ToggleSceneSwitchCommand.svelte';

	export let open: boolean;
</script>

<Modal bind:open on:close={() => (open = false)}>
	<div class="dialog" style="width: min(90cqw, 37.5rem); overflow-y: auto;">
		<p class="dialog-title">OBS</p>
		<div class="frame">
			<ToggleControllerCommand />
			<ToggleSceneSwitchCommand />
		</div>
		<section><p class="heading">Overlay scene</p><SceneSelect /></section>
		<section><p class="heading">OBS scene</p><ObsSceneSelect /></section>
		<section><p class="heading">In this scene</p><ObsItemControl /></section>
		<section><p class="heading">Volume</p><ObsVolumeControl /></section>
	</div>
</Modal>
