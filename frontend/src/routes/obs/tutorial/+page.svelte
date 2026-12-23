<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import LinkRows from '$lib/components/navigation/LinkRows.svelte';
	import { Paintbrush, Plug, Gamepad2, Trophy, Webhook, Workflow, Bot, Swords } from 'lucide-svelte';
	import { TUTORIALS } from '$lib/content/tutorials';

	// Same list the AI assistant reads (content/tutorials).
	const ICONS = { Paintbrush, Plug, Gamepad2, Trophy, Webhook, Workflow, Bot, Swords };
	const tutorials = TUTORIALS.map((t) => ({ label: t.title, description: t.description, path: t.path, icon: ICONS[t.icon] }));
</script>

<Page>
	<LinkRows items={tutorials} />
</Page>
