<script lang="ts">
	import { onMount } from 'svelte';
	import Page from '$lib/components/Page.svelte';
	import LinkRows from '$lib/components/navigation/LinkRows.svelte';
	import { controller, electronEmitter, flows, sceneSwitch, secrets, sharedValues, webhookProfiles, webhooksEnabled } from '$lib/utils/store.svelte';
	import { Clapperboard, Gamepad2, KeyRound, Variable, Workflow, Send } from 'lucide-svelte';

	onMount(() => $electronEmitter.emit('FlowsRequest'));

	const on = (n: number) => (n ? `${n} on` : 'Off');
	let items = $derived([
		{ label: 'Flows', path: '/obs/flows', icon: Workflow, state: on($flows.filter((f) => f.enabled).length) },
		{ label: 'Scene commands', path: '/obs/settings/scene', icon: Clapperboard, state: $sceneSwitch?.enabled ? 'On' : 'Off' },
		{ label: 'Controller commands', path: '/obs/settings/controller', icon: Gamepad2, state: $controller?.enabled ? 'On' : 'Off' },
		{ label: 'Webhooks', path: '/obs/webhook', icon: Send, state: on($webhooksEnabled ? $webhookProfiles.filter((w) => w.enabled).length : 0) },
		{ label: 'Values', path: '/obs/values', icon: Variable, state: `${Object.keys($sharedValues.own).length} saved` },
		{ label: 'Secrets', path: '/obs/secrets', icon: KeyRound, state: `${$secrets?.filter((s) => s.added).length ?? 0} saved` },
	]);
</script>

<Page><LinkRows {items} /></Page>
