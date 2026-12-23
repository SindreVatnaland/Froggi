<script lang="ts">
	import { goto } from '$app/navigation';
	import { flip } from 'svelte/animate';
	import { fly } from 'svelte/transition';
	import { notifications, type NotificationType } from './Notifications.svelte';
	import { isElectron, isOverlayPage } from '$lib/utils/store.svelte';

	const DOTS: Record<NotificationType, string> = { danger: 'dot-danger', success: 'dot-ok', warning: 'dot-warning', info: '', default: '' };

	const onClick = (id: string, link?: string) => {
		notifications.update((n) => n.filter((n) => n.id !== id));
		if (link) goto(link);
	};
</script>

{#if $isElectron || !$isOverlayPage}
	<div class="notifications">
		{#each $notifications as notification (notification.id)}
			<button
				on:click={() => onClick(notification.id, notification.link)}
				on:mouseenter={() => notifications.hold(notification.id)}
				on:mouseleave={() => notifications.release(notification.id, notification.timeout)}
				animate:flip
				class="toast"
				in:fly={{ x: 40, duration: 200 }}
				out:fly={{ x: 40, duration: 200 }}
			>
				<span class="dot {DOTS[notification.type]}" />
				<span>{notification.message}</span>
			</button>
		{/each}
	</div>
{/if}

<style>
	/* Anchored bottom-right, not full width. pointer-events:none so the container never
	   blocks clicks on the app behind it: only the toasts themselves are interactive. */
	.notifications {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 9999;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.5rem;
		padding: 0;
		margin: 0;
		max-width: min(90cqw, 22.5rem);
		pointer-events: none;
	}

	/* Above the phone's Home button. */
	@media (orientation: portrait) {
		.notifications { bottom: 5rem; }
	}

	.toast {
		pointer-events: auto;
		display: flex;
		align-items: baseline;
		gap: 0.625rem;
		padding: 0.625rem 0.875rem;
		border: 1px solid var(--secondary-color);
		border-radius: 0.375rem;
		background: var(--primary-color);
		color: var(--secondary-color);
		font-size: 0.8125rem;
		line-height: 1.45;
		text-align: left;
	}
	.toast:hover { background: var(--tint-color); }
</style>
