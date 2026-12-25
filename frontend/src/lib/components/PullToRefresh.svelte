<script lang="ts">
	import { RefreshCw } from 'lucide-svelte';
	import { page } from '$lib/utils/pageStore';
	import { LINE, pullable } from '$lib/utils/pull';
	import { isEditPage, isElectron, isOverlayPage } from '$lib/utils/store.svelte';

	// Pull down to refresh, only where the browser has none of its own: in the app on an iPhone's home screen, and on the players'
	// pages, whose document doesn't scroll. Safari, Chrome and the installed app on Android do it by themselves everywhere else.
	let path = $derived($page.url.pathname);
	let players = $derived(/^\/set\/(p|station)(\/|$)/.test(path));
	/** One box that fills the window: the page never scrolls, what is in it does. */
	let still = $derived(players || /^\/(live|chat)(\/|$)/.test(path));
	/** Cards that aren't saved yet would be gone, as in the overlay editor. */
	let flow = $derived(/^\/obs\/flows\/(?!problems)./.test(path));
	let on = $derived(!$isElectron && !flow && (players || (!!(navigator as { standalone?: boolean }).standalone && !$isEditPage && (still || !$isOverlayPage))));

	/** Where the finger went down, as long as it can still become a pull. */
	let from: { x: number; y: number } | null = null;
	/** The finger moves the sign. */
	let held = $state(false);
	let loading = $state(false);
	let down = $state(0);
	/** Messages are never drawn on a player's page or the live game (Toast.svelte), so the words are here. */
	let away: ReturnType<typeof setTimeout> | undefined = $state();

	function start(e: TouchEvent) {
		letGo(); // the last finger's end never came when what it held was gone from the page by then
		const touch = e.touches[0];
		from = !loading && e.touches.length === 1 && pullable(e.target as Element, still) ? { x: touch.clientX, y: touch.clientY } : null;
		const under = e.target as Element;
		if (from) under.addEventListener('touchend', () => !under.isConnected && letGo(), { once: true, passive: true }); // only it hears the end then
	}
	function move(e: TouchEvent) {
		if (!from) return;
		const [x, y] = [e.touches[0].clientX - from.x, e.touches[0].clientY - from.y];
		if (!held) {
			if (Math.hypot(x, y) < 10) return; // a tap can wobble as much, and an iPhone forgets the tap when its move is prevented
			// Up, sideways, or something else moves with this finger.
			if (y <= Math.abs(x) || e.defaultPrevented) return void (from = null);
			held = true;
		}
		if (e.cancelable) e.preventDefault(); // no scrolling. An iPhone's page may bounce with the finger by now: the sign comes along
		down = Math.max(0, Math.min(y / 2, LINE * 1.5));
	}
	function letGo() {
		if (loading) return;
		from = null;
		held = false;
		down = 0;
	}
	/** The same address with today's files and today's state. Without Froggi that would end on an error page, in the installed app one without any button. */
	async function end() {
		if (down < LINE) return letGo();
		[from, held, loading, down] = [null, false, true, LINE];
		const there = await fetch('/', { method: 'HEAD', cache: 'no-store', signal: AbortSignal.timeout?.(8000) }).then((answer) => answer.ok, () => false);
		if (there) return location.reload();
		loading = false;
		letGo();
		clearTimeout(away);
		away = setTimeout(() => (away = undefined), 4000);
	}

	/** Only while the sign is there: elsewhere nothing listens to the finger. */
	const listen = (_sign: HTMLElement) => {
		const [stop, passive] = [new AbortController(), { passive: true }];
		const { signal } = stop;
		window.addEventListener('touchstart', start, { ...passive, signal });
		window.addEventListener('touchmove', move, { passive: false, signal });
		window.addEventListener('touchend', end, { ...passive, signal });
		window.addEventListener('touchcancel', letGo, { ...passive, signal });
		return { destroy: () => stop.abort() };
	};
</script>

{#if on}
	<div class="sign" class:held class:loading class:past={down >= LINE} class:away={!down} style="translate: 0 {down}px" use:listen aria-hidden="true">
		<RefreshCw size={18} style="rotate: {down * 3}deg" />
	</div>
{/if}
{#if away}<p class="words" role="status">No connection to Froggi</p>{/if}
<!-- Chrome leaves it to the sign on every players' page, also one whose document could scroll. -->
<svelte:head>{#if on && players}<style>html { overscroll-behavior-y: none; } body { overflow: hidden; }</style>{/if}</svelte:head>

<style>
	.sign {
		position: fixed; z-index: 40; top: -2.5rem; left: calc(50% - 1.125rem);
		display: grid; place-items: center; width: 2.25rem; height: 2.25rem;
		border: 1px solid var(--line-color); border-radius: 50%;
		background: var(--primary-color); color: var(--secondary-color);
		transition: translate 0.2s, visibility 0.2s; pointer-events: none;
	}
	.words {
		position: fixed; z-index: 40; top: 0.75rem; left: 50%; translate: -50%;
		padding: 0.5rem 0.875rem; border: 1px solid var(--danger-color); border-radius: 0.375rem;
		background: var(--primary-color); color: var(--secondary-color); font-size: 0.875rem; white-space: nowrap; pointer-events: none;
	}
	.held { transition: none; }
	.away { visibility: hidden; }
	.past { border-color: var(--secondary-color); background: var(--secondary-color); color: var(--primary-color); }
	.loading > :global(svg) { animation: turn 0.9s linear infinite; }
	@keyframes turn { to { transform: rotate(360deg); } }
	@media (prefers-reduced-motion: reduce) {
		.sign { transition: none; }
		.loading > :global(svg) { animation: none; }
	}
</style>
