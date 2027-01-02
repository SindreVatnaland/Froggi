<script lang="ts">
	import { isEditor } from '$lib/utils/overlayPath';
	import '../app.css';
	import 'svooltip/styles.css';
	import '$lib/styles/fonts.css';
	import '$lib/styles/scrollbar.css';
	import '$lib/styles/styles.css';
	import '$lib/styles/tooltip.css';
	import { onMount } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { navTrail, pathOf, recordNavigation } from '$lib/utils/navHistory';
	import Navbar from '$lib/components/navbar/Navbar.svelte';
	import PhoneBar from '$lib/components/navbar/PhoneBar.svelte';
	import {
		chatOpen,
		electronEmitter,
		isAuthorized,
		isElectron,
		isEditPage,
		isMobile,
		isOverlayPage,
		isPwa,
		liveScene,
		localEmitter,
		statsScene,
		unlocks,
	} from '$lib/utils/store.svelte';

	// The .nav-pad class reserves room for the bars at the sides (landscape) or the Home button below (portrait).
	import GlobalModal from '$lib/components/global/GlobalModal.svelte';
	import BuyMeACoffeeModal from '$lib/components/bmc/BuyMeACoffeeModal.svelte';
	import AuthPrompt from '$lib/components/auth/AuthPrompt.svelte';
	import SecretDialog from '$lib/components/secrets/SecretDialog.svelte';
	import StartggAsk from '$lib/components/dashboard/StartggAsk.svelte';
	import ChatPanel from '$lib/components/chat/ChatPanel.svelte';
	import Toast from '$lib/components/notification/Toast.svelte';
	import PullToRefresh from '$lib/components/PullToRefresh.svelte';
	import { initClient } from '$lib/utils/init.svelte';
	import { page } from '$lib/utils/pageStore';
	import { goto } from '$app/navigation';
	import { keepPage, lastPage } from '$lib/utils/lastPage';
	import { watch } from '$lib/utils/watch.svelte';
	interface Props {
		children?: import('svelte').Snippet;
	}

	let { children }: Props = $props();

	let ready: boolean = $state(false);
	const goOn = lastPage(); // before this start is written down as the last one

	/** The live preview of an overlay (components/obs/overlays/sample): a page of its own that Froggi never hears of. */
	const isSample = window !== window.top && /^\/obs\/overlay\/[^/]+\/preview\/?$/.test(location.pathname) && new URLSearchParams(location.search).has('sample');

	onMount(async () => {
		if (isSample) return void (ready = true);
		await initClient();
		initWakeLock();
		if (goOn) await goto(goOn); // above Home, so "back" leads there
		ready = true;

		$localEmitter.setMaxListeners(100);
		$electronEmitter.setMaxListeners(100);	});

	let wakeLock: WakeLockSentinel | null = null;

	const requestWakeLock = async () => {
		if (!hasWakeLockSupport || document.visibilityState !== 'visible') return;
		try {
			wakeLock = await navigator.wakeLock.request('screen');
		} catch {}
	};

	/** Pages without app chrome: OBS sources, the live viewer, phone striking pages. */
	const isOverlayPath = (pathname: string) =>
		/^\/obs\/overlay\/(?!assets|deleted)./.test(pathname) ||
		pathname.startsWith('/obs/game-preview') ||
		pathname.startsWith('/obs/opponent') ||
		pathname.startsWith('/live') ||
		/^\/set\/(p|station)(\/|$)/.test(pathname) ||
		pathname.startsWith('/client/');
	const setOverlayPage = (url: typeof $page.url, electron: boolean | undefined) => {
		const editor = isEditor(url.pathname, !!electron);
		isOverlayPage.set(isOverlayPath(url.pathname) && !editor);
		isEditPage.set(editor);
		if (!$isEditPage) statsScene.set($liveScene); // the editor's own scene ends with it
	};

	const initWakeLock = () => {
		requestWakeLock();
		document.addEventListener('visibilitychange', requestWakeLock);
		document.addEventListener('visibilitychange', () => keepPage(location));
	};
	let pageArea: HTMLElement = $state()!; // beside the chat the page scrolls in here instead of in the window

	afterNavigate(({ from, to }) => {
		keepPage(location);
		if (to) recordNavigation(pathOf(to.url)); // trail for the dynamic back button (components/navigation/BackButton.svelte)
		// A link to a part of a page (#…) has already scrolled there. The first page has no "from" address.
		if (!to?.url?.hash && from?.url?.pathname !== to?.url?.pathname) pageArea?.scrollTo(0, 0);
	});
	// Hide the navbar (and its padding) for overlay pages and for direct/popup URLs
	// opened with ?nonav (e.g. the live-view popup window).
	let nonav = $derived($page.url.searchParams.has('nonav'));
	// From the path itself: the store is still the last page's here, so the bars stayed away after leaving the editor.
	let chromeless = $derived(nonav || (isOverlayPath($page.url.pathname) && !isEditor($page.url.pathname, !!$isElectron)));
	// A phone has its bar instead, also below the live game. Not for somebody who followed a shared link to the game: they came to watch.
	let watching = $derived($page.url.pathname.startsWith('/live'));
	let phoneBar = $derived($isMobile && !nonav && (watching ? $isAuthorized || $isPwa || $navTrail[0] !== '/live' : !chromeless));
	const hasWakeLockSupport = 'wakeLock' in navigator;
	let besideChat = $derived(!!$isElectron && $chatOpen);

	watch(() => [$page.url, $isElectron] as const, ([url, electron]) => setOverlayPage(url, electron));
	// Below the line above: the first run goes from top to bottom once, and an overlay in OBS would keep the page's colour behind it.
	watch(() => $isOverlayPage && !$isElectron, (transparent) => {
		document.body.style.backgroundColor = transparent ? 'transparent' : 'var(--primary-color)';
	});
	// Lets the local MCP server default overlay-write targeting to whatever the user is
	// looking at. Desktop app only — window.electron only exists here, never in the
	// external OBS browser-source/live-viewer pages.
	watch(() => [$isElectron, $page.url.pathname] as const, ([app, path]) => {
		if (app) window.electron.routeChange(path);
	});
</script>

{#if $isElectron}
	<div class="w-screen px-16">
		<div class="dragbar"></div>
	</div>
{/if}

<PullToRefresh />
{#if ready}
	<div class:beside={besideChat}>
		{#if $isElectron}<ChatPanel />{/if}
		<div class="app" class:phone={phoneBar} class:sides={$isElectron} class:watching>
			{#if phoneBar}<PhoneBar />{:else if !chromeless}<Navbar />{/if}
			<GlobalModal />
			<BuyMeACoffeeModal />
			<AuthPrompt />
			<SecretDialog />
			<StartggAsk />
			<Toast />
			<div class="page" class:nav-pad={!chromeless && !phoneBar} bind:this={pageArea}>
				{#key $unlocks}{@render children?.()}{/key}
			</div>
		</div>
	</div>
{:else}
	<!-- Initial connect (WS handshake / init data) — show progress instead of a blank screen. -->
	<div class="app-loading background-primary-color text-secondary-color">
		<img src="/icon.png" alt="Froggi" class="app-loading-icon" />
		<div class="app-loading-bar"><div class="app-loading-fill"></div></div>
		<span class="app-loading-text">Connecting…</span>
	</div>
{/if}

<style>
	:root {
		font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu,
			Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
	}

	/* In a browser the side navbars (and thus this padding) only exist in landscape. Portrait uses a
	   floating Home button, so don't waste horizontal space there. */
	@media (orientation: landscape) {
		.nav-pad {
			padding-left: 5rem;
			padding-right: 5rem;
		}
	}
	/* The end of a page can be scrolled clear of the Home button. */
	@media (orientation: portrait) {
		.nav-pad { padding-bottom: 4rem; }
	}
	/* The app has them in every window, and no Home button. */
	.sides { --bar: 0rem; --home-line: 0rem; --home-button: 0rem; }
	.sides .nav-pad { padding: 0 5rem; }
	/* The page's scrollbar beside the right bar, not under it. */
	.beside .nav-pad {
		margin-right: 4rem;
		padding-right: 1rem;
	}
	/* A phone: the bar's height, also for what is fixed to the bottom of a page. An iPhone's home line is in it, and there is
	   no floating Home button to keep clear of. */
	.phone { --bar: calc(3.5rem + env(safe-area-inset-bottom)); --home-line: 0rem; --home-button: 0rem; }
	.phone .page { padding-bottom: var(--bar); }
	@media (orientation: landscape) {
		.phone.watching { --bar: 0rem; }
	}

	/* The chat and the app side by side. "contain" keeps everything the app fixes to the window (bars, dialogs, the
	   overlay editor) inside its own area, and cqw is that area's width. Without the chat none of this applies. */
	.beside {
		display: flex;
		height: 100vh;
	}
	.beside .app {
		flex: 1;
		min-width: 0;
		contain: layout;
		container-type: inline-size;
	}
	.beside .page {
		position: relative;
		height: 100%;
		overflow: auto;
		/* In the middle of the window now, so as quiet as the chat's own. */
		scrollbar-width: thin;
		scrollbar-color: var(--line-color) transparent;
	}
	.beside .page > :global(*) {
		scrollbar-color: auto;
	}

	.app-loading {
		position: fixed;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.app-loading-icon { width: 64px; height: 64px; opacity: 0.9; }
	.app-loading-bar {
		width: min(60vw, 220px);
		height: 4px;
		border-radius: 999px;
		background: color-mix(in srgb, var(--secondary-color) 20%, transparent);
		overflow: hidden;
	}
	.app-loading-fill {
		width: 40%;
		height: 100%;
		border-radius: 999px;
		background: var(--secondary-color);
		animation: app-loading-slide 1.1s ease-in-out infinite;
	}
	@keyframes app-loading-slide {
		0% { transform: translateX(-120%); }
		100% { transform: translateX(320%); }
	}
	.app-loading-text { font-size: 0.8125rem; color: var(--muted-color); }
</style>
