<script lang="ts">
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { electronEmitter, sceneSwitch } from '$lib/utils/store.svelte';

	const toggleSceneCommandState = () => {
		$electronEmitter.emit('SceneSwitchCommandStateToggle');
		notifications.success(
			`Scene commands ${isSceneCommandEnabled ? 'turned off' : 'turned on'}`,
			1500,
		);
	};

	$: isSceneCommandEnabled = $sceneSwitch?.enabled;
</script>

<label class="row">
	<span class="grow"><b>Scene commands</b></span>
	<input type="checkbox" class="switch" checked={isSceneCommandEnabled} on:change={toggleSceneCommandState} />
</label>
