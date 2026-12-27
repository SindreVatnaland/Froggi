<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import LinkRows from '$lib/components/navigation/LinkRows.svelte';
	import { obsConnection, obsProcessStatus } from '$lib/utils/store.svelte';
	import { obsStatus, OBS_STATUS_TEXT } from '$lib/utils/obsStatus';
	import { Layers, Trophy, BookOpen, Clapperboard, PlugZap, Workflow } from 'lucide-svelte';

	// URLs stay under /obs (OBS browser sources and bookmarks point here); only the labels say "Stream".
	let items = $derived([
		{ label: 'Overlays', path: '/obs/overlay', icon: Layers },
		{ label: 'Tournament dashboard', path: '/obs/dashboard', icon: Trophy },
		{ label: 'Highlights', path: '/obs/highlights', icon: Clapperboard },
		{ label: 'OBS connection', path: '/obs/setup', icon: PlugZap, state: OBS_STATUS_TEXT[obsStatus($obsConnection, $obsProcessStatus?.running)] },
		{ label: 'Automation', path: '/obs/automation', icon: Workflow },
		{ label: 'Tutorials', path: '/obs/tutorial', icon: BookOpen },
	]);
</script>

<Page><LinkRows {items} /></Page>
