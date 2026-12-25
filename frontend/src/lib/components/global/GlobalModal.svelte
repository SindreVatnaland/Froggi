<script lang="ts">
	import { isOverlayPage, isPwa } from '$lib/utils/store.svelte';
	import Modal from '$lib/components/modal/Modal.svelte';
	import { onMount } from 'svelte';
	import PwaHowTo from '$lib/components/modal/mobile/PwaHowTo.svelte';

	let isPwaOpen = $state(false);

	onMount(() => {
		if ($isOverlayPage || localStorage.getItem('skipPwaTutorial')) return; // a player who only visits doesn't need the app

		setTimeout(() => {
			isPwaOpen = !$isPwa;
			localStorage.setItem('skipPwaTutorial', 'true');
		}, 1500);
	});
</script>

<div>
	<Modal
		open={isPwaOpen}
		onclose={() => (isPwaOpen = false)}
		class="w-[90%] h-72 min-w-72 max-w-[612px] rounded-lg"
	>
		<PwaHowTo />
	</Modal>
</div>
