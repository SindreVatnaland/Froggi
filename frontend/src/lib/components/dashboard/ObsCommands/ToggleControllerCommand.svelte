<script lang="ts">
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { electronEmitter, controller } from '$lib/utils/store.svelte';

	const toggleControllerCommandState = () => {
		$electronEmitter.emit('ControllerCommandStateToggle');
		notifications.success(
			`Controller commands ${isControllerCommandEnabled ? 'turned off' : 'turned on'}`,
			1500,
		);
	};

	$: isControllerCommandEnabled = $controller.enabled;
</script>

<label class="row">
	<span class="grow"><b>Controller commands</b></span>
	<input type="checkbox" class="switch" checked={isControllerCommandEnabled} on:change={toggleControllerCommandState} />
</label>
