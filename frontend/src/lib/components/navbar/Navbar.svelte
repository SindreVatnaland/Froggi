<script lang="ts">
	import NavButton from '$lib/components/navbar/NavButton.svelte';
	import { fly } from 'svelte/transition';
	import {
		chatDevices,
		chatOpen,
		chatStatus,
		dolphinState,
		electronEmitter,
		isElectron,
		isIframe,
		isOverlayPage,
		obsConnection,
	} from '$lib/utils/store.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$lib/utils/pageStore';
	import Mobile from '$lib/components/modal/electron/Mobile.svelte';
	import ConnectionStateButton from './ConnectionStateButton.svelte';
	import ElectronVersionButton from './ElectronVersionButton.svelte';
	import { tooltip } from 'svooltip';
	import BuyMeACoffee from './BuyMeACoffee.svelte';
	import { showChat } from '$lib/components/chat/ChatPanel.svelte';
	import { House, Smartphone, Settings, FlaskConical, Gamepad2 } from 'lucide-svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';

	// Non-overlay pages: Electron always on, browser timer-based.
	// Overlay pages: timer-based for both (auto-hide, reveal on activity).
	let isVisible = $state(false);
	let visibilityTimer: ReturnType<typeof setTimeout>;

	function startHideTimer() {
		clearTimeout(visibilityTimer);
		visibilityTimer = setTimeout(() => {
			isVisible = false;
		}, 4000);
	}

	function onActivity() {
		if ($isIframe) return;
		if ($isElectron && !$isOverlayPage) return;
		isVisible = true;
		startHideTimer();
	}

	const openUrl = (url: string) => {
		$electronEmitter.emit('OpenUrl', url);
	};

	let path = $derived($page.url.pathname);
	const at = (path: string, page: string) => path === page || path.startsWith(`${page}/`);

	let isMobileOpen: boolean = $state()!;
	let width: number = $state()!;
	let height: number = $state()!;

	// The app keeps its bars in a tall window too (half a screen): it is at least 800 wide, and only they have the chat, the phone's code, the states and the update.
	let isVertical = $derived(!$isElectron && width < height);

	// On overlay pages: timer-based for both. On other pages: Electron always on.
	let showNav = $derived($isOverlayPage ? isVisible : $isElectron || isVisible);
</script>

<svelte:window
	bind:innerWidth={width}
	bind:innerHeight={height}
	onclick={onActivity}
	ontouchstart={onActivity}
	ontouchmove={onActivity}
	ontouchend={onActivity}
	onmousemove={onActivity}
/>

{#if showNav}
	{#if !isVertical}
		<!-- Left sidebar -->
		{#if $isElectron}
			<div
				class="fixed top-0 left-0 h-screen w-16 m-0 flex flex-col border-r edge justify-between py-4 items-center space-y-4 z-50 background-primary-color"
			>
				<div class="w-full flex flex-col gap-2 justify-start h-[20%]">
					<!-- back handled by per-page buttons -->
				</div>

				<div class="flex flex-col gap-2 justify-center flex-1">
					<div class="flex flex-col items-center gap-2">
						<div
							class="relative"
							use:tooltip={{
								content: `<p>Home</p>`,
								html: true,
								placement: 'right',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton active={path === '/'} click={() => goto('/')}>
								<House size={22} strokeWidth={1.5} />
							</NavButton>
							<!-- A phone waits for an answer there (PhoneAsks.svelte). -->
							{#if path !== '/' && $chatDevices.some((phone) => phone.since === null)}<span class="absolute top-0 right-0 dot dot-warning"></span>{/if}
						</div>
					</div>
					<div class="flex flex-col items-center gap-2">
						<div
							class="relative"
							use:tooltip={{
								content: `<p>AI chat</p>`,
								html: true,
								placement: 'right',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton style={$chatOpen ? 'color: var(--secondary-color)' : ''} click={() => showChat(!$chatOpen)}>
								<ChatIcon active={$chatOpen} />
							</NavButton>
							<!-- Still writing while the chat is closed. -->
							{#if $chatStatus?.busy && !$chatOpen}<span class="absolute top-0 right-0 w-2 h-2 rounded-full animate-pulse background-secondary-color"></span>{/if}
						</div>
					</div>
					<div class="flex flex-col items-center gap-2">
						<div
							use:tooltip={{
								content: `<p>Join Discord</p>`,
								html: true,
								placement: 'right',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton click={() => openUrl('https://discord.gg/rX7aQmbrEa')}>
								<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
									<path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057c.002.022.016.044.027.056a19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.292a.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.1.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
								</svg>
							</NavButton>
						</div>
						<div
							use:tooltip={{
								content: `<p>GitHub</p>`,
								html: true,
								placement: 'right',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton
								click={() => openUrl('https://github.com/SindreVatnaland/Froggi')}
							>
								<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
									<path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/>
								</svg>
								</NavButton>
							</div>
							<div
								use:tooltip={{
									content: `<p>Buy me a coffee</p>`,
									html: true,
									placement: 'right',
									delay: [1000, 0],
									offset: 25,
								}}
							>
								<BuyMeACoffee />
							</div>
						</div>
				</div>
				<div class="w-full flex flex-col gap-2 justify-end items-center h-[20%]">
					<ElectronVersionButton />
				</div>
			</div>
		{:else}
			<!-- Browser: animate in/out -->
			<div
				in:fly|global={{ x: -100, duration: 150 }}
				out:fly|global={{ x: -100, duration: 400 }}
				class="fixed top-0 left-0 h-screen w-16 m-0 flex flex-col border-r edge justify-between py-4 items-center space-y-4 z-50 background-primary-color"
			>
				<div class="w-full flex flex-col gap-2 justify-start h-[20%]">
					<!-- back handled by per-page buttons -->
				</div>
				<div class="flex flex-col gap-2 justify-center flex-1">
					<div class="flex flex-col items-center gap-2">
						<NavButton active={path === '/'} click={() => goto('/')}>
							<House size={22} strokeWidth={1.5} />
						</NavButton>
					</div>
				</div>
			</div>
		{/if}

		<!-- Right sidebar -->
		{#if $isElectron}
			<div
				class="fixed top-0 right-0 h-screen w-16 m-0 flex flex-col background-primary-color border-l edge justify-between py-4 items-center space-y-4 z-50"
			>
				<div class="h-[20%]"></div>

				<div class="flex-1 flex flex-col gap-2 justify-center">
					<div class="flex flex-col items-center gap-2">
						<ConnectionStateButton
							iconPath="/image/button-icons/obs.png"
							label="Stream"
							connectionState={$obsConnection.state}
							active={at(path, '/obs') && !at(path, '/obs/debug')}
							click={() => goto('/obs')}
						/>
						<div
							use:tooltip={{
								content: `<p>Mobile app</p>`,
								html: true,
								placement: 'left',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton click={() => (isMobileOpen = true)}>
								<Smartphone size={22} strokeWidth={1.5} />
							</NavButton>
						</div>
						<div
							use:tooltip={{
								content: `<p>Settings</p>`,
								html: true,
								placement: 'left',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton active={at(path, '/settings')} click={() => goto('/settings')}>
								<Settings size={22} strokeWidth={1.5} />
							</NavButton>
						</div>
						<div
							use:tooltip={{
								content: `<p>Minigames</p>`,
								html: true,
								placement: 'left',
								delay: [1000, 0],
								offset: 25,
							}}
						>
							<NavButton active={at(path, '/minigames')} click={() => goto('/minigames')}>
								<Gamepad2 size={22} strokeWidth={1.5} />
							</NavButton>
						</div>
						{#if import.meta.env.DEV}
							<NavButton active={at(path, '/obs/debug')} click={() => goto('/obs/debug')}>
								<FlaskConical size={22} strokeWidth={1.5} />
							</NavButton>
						{/if}
					</div>
				</div>

				<div class="w-full flex flex-col gap-2 justify-end items-center h-[20%]">
					<ConnectionStateButton
						iconPath="/image/button-icons/dolphin.svg"
						connectionState={$dolphinState}
					/>
				</div>
			</div>
		{:else}
			<div
				in:fly|global={{ x: 100, duration: 150 }}
				out:fly|global={{ x: 100, duration: 400 }}
				class="fixed top-0 right-0 h-screen w-16 m-0 flex flex-col background-primary-color border-l edge justify-between py-4 items-center space-y-4 z-50"
			>
				<div class="flex-1 flex flex-col gap-2 justify-center">
					<div class="flex flex-col items-center gap-2">
						<ConnectionStateButton
							iconPath="/image/button-icons/obs.png"
							label="Stream"
							connectionState={$obsConnection.state}
							active={at(path, '/obs') && !at(path, '/obs/debug')}
							click={() => goto('/obs')}
						/>
						<NavButton active={at(path, '/settings')} click={() => goto('/settings')}>
							<Settings size={22} strokeWidth={1.5} />
						</NavButton>
					</div>
				</div>
			</div>
		{/if}
	{:else}
		<!-- Portrait in a browser (a tablet, a narrow window; a phone has PhoneBar.svelte): a single floating Home button. Everything else is
		     reached from the home page's nav grid, so the bar no longer overlaps content. -->
		{#if $page.url.pathname !== '/'}
			<button
				in:fly|global={{ y: 60, duration: 150 }}
				class="fixed bottom-4 right-4 z-50 w-12 h-12 rounded-full border border-secondary-color flex items-center justify-center background-primary-color text-secondary-color"
				onclick={() => goto('/')}
				aria-label="Home"
			>
				<House size={20} strokeWidth={1.75} />
			</button>
		{/if}
	{/if}
{/if}

<Mobile bind:open={isMobileOpen} />

<style>
	.edge { border-color: var(--line-color); }
</style>
