<script lang="ts">
	import { page } from '$lib/utils/pageStore';
	import { House, Lock, Radio, Trophy } from 'lucide-svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { pathOf } from '$lib/utils/navHistory';
	import { needsPassword, PHONE_PAGES } from '$lib/utils/pages';
	import { chatPhone, isAuthorized, isConnected } from '$lib/utils/store.svelte';

	// At the bottom of a phone: the pages with a word in utils/pages.ts. The others are on Home. Its height is --bar (routes/+layout.svelte).
	const ICONS: Record<string, typeof House | typeof ChatIcon> = { '/': House, '/obs/dashboard': Trophy, '/live': Radio, '/chat': ChatIcon };
	let at = $derived(pathOf($page.url));
	let places = $derived(PHONE_PAGES.filter((p) => p.phone).map(({ path, phone }) => ({
		path, phone,
		/** Not for this phone yet. It opens anyway: the page says what is missing. */
		locked: (needsPassword(path) && !$isAuthorized) || (path === '/chat' && $chatPhone?.access !== 'yes'),
	})));
</script>

<nav class="background-primary-color" class:game={at === '/live'} aria-label="Froggi">
	{#if $isConnected === false && at !== '/chat'}<p class="gone" role="status">No connection to Froggi, trying again</p>{/if}
	{#each places as { path, phone, locked } (path)}
		{@const SvelteComponent = ICONS[path]}
		<a href={path} aria-current={at === path ? 'page' : undefined}>
			<span class="icon" class:locked>
				<SvelteComponent size={22} {...path === '/chat' ? { active: at === path } : { strokeWidth: 1.5 }} />
				{#if path === '/chat' && $chatPhone?.busy && !locked && at !== path}<i class="background-secondary-color"></i>{/if}
			</span>
			<span class="word" class:locked>{#if locked}<Lock size={11} aria-label="Locked" />{/if}{phone}</span>
		</a>
	{/each}
</nav>

<style>
	/* Under the dialogs. */
	nav { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; display: flex; height: var(--bar); padding-bottom: env(safe-area-inset-bottom); border-top: 1px solid var(--line-color); }
	a { display: flex; flex: 1; margin-top: -1px; border-top: 2px solid transparent; flex-direction: column; align-items: center; justify-content: center; gap: 0.1875rem; color: var(--muted-color); font-size: 0.75rem; line-height: 1; -webkit-tap-highlight-color: transparent; }
	a:active { background: var(--tint-color); }
	/* Where you are: ink, and a line at the top. */
	[aria-current] { border-color: var(--secondary-color); color: var(--secondary-color); font-weight: 700; }
	.icon { position: relative; }
	.word { display: flex; align-items: center; gap: 0.1875rem; }
	/* As long as it lasts: nothing that is tapped arrives. The chat says it above its field. */
	.gone { position: absolute; right: 0; bottom: 100%; left: 0; padding: 0.5rem; background: var(--secondary-color); color: var(--primary-color); font-size: 0.8125rem; text-align: center; }
	/* The AI is still writing. */
	i { position: absolute; top: -1px; right: -5px; width: 0.5rem; height: 0.5rem; border-radius: 50%; animation: pulse 1.4s ease-in-out infinite; }
	@keyframes pulse { 50% { opacity: 0.25; } }
	/* A phone on its side shows only the game. */
	@media (orientation: landscape) { .game { display: none; } }
</style>
