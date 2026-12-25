<script lang="ts">
	import { onMount } from 'svelte';

	let deviceType: 'iOS' | 'Android' | 'other' = $state('other');

	onMount(() => {
		// Check if window and navigator are available
		if (typeof window !== 'undefined' && navigator?.userAgent) {
			const userAgent = navigator.userAgent.toLowerCase();

			if (userAgent.includes('android')) {
				deviceType = 'Android';
			} else if (
				userAgent.includes('iphone') ||
				userAgent.includes('ipad') ||
				userAgent.includes('ipod')
			) {
				deviceType = 'iOS';
			} else {
				deviceType = 'other';
			}
		}
	});
</script>

<div class="dialog" style="width: min(90cqw, 36rem); overflow-y: auto;">
	<p class="dialog-title">Add Froggi to your home screen</p>
	<p>Then it opens like an app, on the whole screen.</p>
	{#if deviceType === 'iOS'}
		<img src="/image/tutorial/embed/add-to-homescreen-ios-1.png" alt="Add app to home screen" />
		<img src="/image/tutorial/embed/add-to-homescreen-ios-2.png" alt="Add app to home screen" />
	{:else if deviceType === 'Android'}
		<p>Open the browser's menu and tap "Add to home screen".</p>
	{/if}
</div>

<style>
	img { width: 100%; border: 1px solid var(--line-color); border-radius: 0.375rem; }
</style>
