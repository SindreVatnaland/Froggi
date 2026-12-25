<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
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
	<div class="notifications" class:above={$page.url.pathname === '/chat'} class:over-scenes={/^\/obs\/overlay(\/deleted)?\/?$/.test($page.url.pathname)}>
		{#each $notifications as notification (notification.id)}
			<button
				onclick={() => onClick(notification.id, notification.link)}
				onmouseenter={() => notifications.hold(notification.id)}
				onmouseleave={() => notifications.release(notification.id, notification.timeout)}
				animate:flip
				class="toast"
				in:fly|global={{ x: 40, duration: 200 }}
				out:fly|global={{ x: 40, duration: 200 }}
			>
				<span class="dot {DOTS[notification.type]}"></span>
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
		bottom: calc(1rem + var(--bar, 0rem)); /* above a phone's bar */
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

	/* Above the floating Home button. */
	@media (orientation: portrait) {
		.notifications { bottom: calc(1rem + var(--bar, 4rem)); }
	}
	/* Overlays has a line with the scenes there. */
	.notifications.over-scenes { bottom: calc(4.25rem + var(--bar, 0rem)); }
	/* The chat on a phone: below its top, not on the field and Send. */
	.notifications.above { top: 3.5rem; bottom: auto; }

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
