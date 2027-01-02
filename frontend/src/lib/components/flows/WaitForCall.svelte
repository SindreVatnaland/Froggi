<script lang="ts">
	// "Another app": the next real call fills in the example, so the next cards offer what that app really sends.
	import { onMount, untrack } from 'svelte';
	import type { FlowNode } from '$lib/models/types/flow';
	import { page } from '$lib/utils/pageStore';
	import { isJson } from '$lib/utils/flowEngine';
	import { SENT_EXAMPLE, WAIT_FOR_CALL_MS } from '$lib/utils/appCall';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import { electronEmitter, flowAddresses, localEmitter } from '$lib/utils/store.svelte';

	interface Props {
		node: FlowNode;
		onchange: () => void;
	}

	let { node, onchange }: Props = $props();

	let d = $derived(node.data as { type: 'appCall'; example?: string; calledAt?: string });
	let waiting = $state(false);
	/** Another page waits in its place. */
	let isTaken = $state(false);
	let hasAddress = $derived(!!$flowAddresses[`${$page.params.id}/${node.id}`]);
	let calledAt = $derived(d.calledAt ? new Date(d.calledAt) : undefined);
	let when = $derived(calledAt && `${calledAt.toDateString() === new Date().toDateString() ? 'at' : `on ${calledAt.toLocaleDateString([], { day: 'numeric', month: 'short' })} at`} ${calledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`);

	let ends: ReturnType<typeof setTimeout>;
	const wait = (isOn: boolean) => {
		clearTimeout(ends);
		if (isOn) ends = setTimeout(() => (waiting = false), WAIT_FOR_CALL_MS);
		waiting = isOn;
		isTaken = false;
		$electronEmitter.emit('FlowWaitForCall', $page.params.id!, node.id, isOn);
	};
	onMount(() => {
		const emitter = $localEmitter, flowId = $page.params.id!, id = untrack(() => node.id);
		const show: MessageEvents['FlowCalled'] = (call) => {
			if (!waiting || call.flowId !== flowId || call.card !== id) return;
			waiting = false;
			d.example = call.example;
			d.calledAt = call.at;
			onchange();
		};
		const taken = () => {
			if (!waiting) return;
			clearTimeout(ends);
			waiting = false;
			isTaken = true;
		};
		emitter.on('FlowCalled', show);
		emitter.on('FlowWaitTaken', taken);
		return () => {
			emitter.off('FlowCalled', show);
			emitter.off('FlowWaitTaken', taken);
			clearTimeout(ends);
			if (waiting) $electronEmitter.emit('FlowWaitForCall', flowId, id, false);
		};
	});
	const typed = () => {
		d.calledAt = d.example?.trim() && d.calledAt !== undefined ? '' : undefined; // still what somebody sent: a shared flow leaves it out
		onchange();
	};
</script>

{#if waiting}
	<div class="waiting" role="status"><span class="dot dot-warning"></span><span class="grow">Waiting. Let the other app call now.</span><button class="btn-quiet" onclick={() => wait(false)}>Cancel</button></div>
{:else}
	<button class="btn btn-main" disabled={!hasAddress} onclick={() => wait(true)}>Wait for a call</button>
	{#if isTaken}<p class="note" role="status">Another window waits now</p>{/if}
{/if}
{#if when}<p class="called" role="status"><span class="dot dot-ok"></span>It called {when}</p>{/if}
<label>{when ? 'What it sent' : 'Example'}<textarea class="field" rows="5" spellcheck="false" placeholder={SENT_EXAMPLE} bind:value={d.example} oninput={typed}></textarea></label>
{#if /^\s*[{[]/.test(d.example ?? '') && !isJson(d.example!)}<p class="note error">This JSON has a mistake</p>
{:else if !when}<p class="note">Only for Test, Try it and Insert</p>{/if}

<style>
	.waiting, .called { display: flex; align-items: center; gap: 0.5rem; }
	.waiting { min-height: 2rem; }
	.called { color: var(--success-ink, var(--secondary-color)); font-weight: 600; }
	label { display: flex; flex-direction: column; gap: 0.25rem; color: var(--muted-color); font-weight: 600; }
	textarea { background: var(--tint-color); font-family: ui-monospace, 'Cascadia Code', monospace; font-size: 0.75rem; line-height: 1.5; field-sizing: content; max-height: 16rem; }
	.error { color: var(--danger-color); }
</style>
