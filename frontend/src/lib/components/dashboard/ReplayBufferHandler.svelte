<script lang="ts">
	import { ConnectionState } from '$lib/models/enum';
	import { CommandType } from '$lib/models/types/commandTypes';
	import { electronEmitter, obsConnection } from '$lib/utils/store.svelte';
	import { notifications } from '../notification/Notifications.svelte';

	const saveReplayBuffer = () => {
		if ($obsConnection.state !== ConnectionState.Connected) {
			notifications.warning('OBS is not running', 3000);
			return;
		}
		if (!$obsConnection.replayBufferState?.outputActive) {
			notifications.warning('Replay buffer is not active', 3000);
			return;
		}
		$electronEmitter.emit('ExecuteCommand', CommandType.Obs, 'SaveReplayBuffer');
	};
</script>

<button class="btn" on:click={saveReplayBuffer}>Save replay</button>
