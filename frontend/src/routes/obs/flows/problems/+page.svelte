<script lang="ts">
	import Page from '$lib/components/Page.svelte';
	import { onMount } from 'svelte';
	import { electronEmitter, flowFailures, flows, secrets } from '$lib/utils/store.svelte';
	import { SCENE_NAMES, flowProblems } from '$lib/utils/flowProblems';
	import { keyHtml, wholeFlow } from '$lib/components/flows/keyText';

	// Flows → Problems: scenes nothing switches to, enabled flows that don't validate, recent action failures.
	onMount(() => {
		$electronEmitter.emit('FlowsRequest');
		$electronEmitter.emit('FlowFailuresRequest');
	});

	let problems = $derived(flowProblems($flows, $flowFailures, $secrets));
	let errors = $derived(problems.filter((p) => p.kind !== 'scene'));
	let scenes = $derived(problems.filter((p) => p.kind === 'scene'));
	const time = (iso?: string) => (iso ? new Date(iso).toLocaleTimeString() : '');
</script>

<Page>
	{#if !problems.length}
		<p>Your flows run fine.</p>
	{/if}

	{#if errors.length}
		<div class="head">
			<h2 class="heading">Errors</h2>
			{#if $flowFailures.length}<button class="btn-quiet" onclick={() => $electronEmitter.emit('FlowFailuresClear')}>Clear</button>{/if}
		</div>
		<div class="frame">
			{#each errors as p, i (i)}
				<div class="row">
					<span class="dot dot-danger"></span>
					<span class="grow">{@html keyHtml(p.message, wholeFlow($flows.find((f) => f.id === p.flowId)))}{#if p.at}<span class="note block">{time(p.at)}</span>{/if}</span>
					{#if p.flowId && $flows.some((f) => f.id === p.flowId)}<a class="btn" href="/obs/flows/{p.flowId}">Open</a>{/if}
				</div>
			{/each}
		</div>
	{/if}

	{#if scenes.length}
		<div class="head">
			<h2 class="heading">No flow switches to</h2>
			<button class="btn-quiet" onclick={() => $electronEmitter.emit('FlowRestoreSceneDefault')}>Restore Froggi's own scene flow</button>
		</div>
		<div class="frame">
			{#each scenes as p (p.scene)}
				<div class="row"><span class="dot dot-warning"></span> <span class="grow">{p.scene ? SCENE_NAMES[p.scene] : p.message}</span></div>
			{/each}
		</div>
	{/if}
</Page>

<style>
	.head { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
	* + .head { margin-top: 1.5rem; }
	.head .heading { margin-top: 0; }
</style>
