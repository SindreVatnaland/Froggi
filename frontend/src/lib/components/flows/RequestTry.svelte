<script lang="ts">
	import { onMount } from 'svelte';
	import StateTree from './StateTree.svelte';
	import { keyHtml, type KeyNames } from './keyText';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import type { FlowAction } from '$lib/models/types/flow';
	import { copyText } from '$lib/utils/copyText';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import { page } from '$lib/utils/pageStore';
	import { electronEmitter, localEmitter } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	/** "Try it" on a web request that saves its answer: what it answers right now. A click on a value copies it for another card. */
	interface Props {
		card: Extract<FlowAction, { type: 'httpPost' }>;
		names: KeyNames;
		/** Lets the secrets in it go to its site, as "Save" does. */
		allow: () => void;
		/** The names in the answer, for the cards after it. */
		onanswer: (shape: string[]) => void;
	}

	let { card, names, allow, onanswer }: Props = $props();

	let asking = $state(false);
	let tried: Parameters<MessageEvents['FlowRequestTried']>[0] | undefined = $state.raw();

	const inView = (node: HTMLElement) => node.scrollIntoView({ block: 'nearest' });
	const tryIt = () => {
		tried = undefined;
		asking = true;
		allow();
		$electronEmitter.emit('FlowRequestTry', $page.params.id, $state.snapshot(card));
	};
	const copy = async (key: string) => {
		await copyText(`{{${key}}}`);
		notifications.success(`Copied ${names.label(key)}`, 1200);
	};
	onMount(() => {
		const emitter = $localEmitter;
		const show: MessageEvents['FlowRequestTried'] = (answer) => {
			if (!asking || answer.name !== card.key?.trim()) return; // it was changed meanwhile
			tried = answer;
			asking = false;
			if (answer.shape) onanswer(answer.shape);
		};
		emitter.on('FlowRequestTried', show);
		return () => emitter.off('FlowRequestTried', show);
	});
	watch(() => JSON.stringify({ ...card, answer: undefined }), () => {
		tried = undefined;
		asking = false;
	});
</script>

<button class="btn self-start" disabled={asking || !card.url?.trim()} onclick={tryIt}>Try it</button>
{#if tried?.problem}<p class="note problem" use:inView>{@html keyHtml(tried.problem, names)}</p>{/if}
{#if tried?.rows}<div class="answer" use:inView><StateTree rows={tried.rows} groups={tried.groups} whole all="Copy all" onpick={copy} /></div>{/if}

<style>
	.problem { color: var(--danger-color); overflow-wrap: anywhere; }
	.answer { max-height: 20rem; overflow-y: auto; border: 1px solid var(--line-color); border-radius: 0.25rem; }
</style>
