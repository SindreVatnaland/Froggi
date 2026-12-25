<script lang="ts">
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import type { Flow } from '$lib/models/types/flow';
	import { aiFor, aiMissing, askAiCards, asksWhat } from '$lib/utils/askAi';
	import { chatModels, chatStatus, electronEmitter, isElectron } from '$lib/utils/store.svelte';

	/** The switch of a flow, with a word beside it if there is one. A flow that asks the person's AI says what that costs before it goes on: once, never while it runs. */
	interface Props {
		flow: Flow;
		set: (on: boolean) => void;
		children?: import('svelte').Snippet;
	}

	let { flow, set, children }: Props = $props();

	let asks = $state(false);
	const flip = (e: Event) => {
		if (flow.enabled || !cards.length) return set(!flow.enabled);
		e.preventDefault();
		asks = true;
		if (!$isElectron) return;
		if ($chatStatus?.setup !== 'ready') $electronEmitter.emit('ChatRequest');
		if (cards.some((c) => c.ai)) $electronEmitter.emit('ChatModelsRequest');
	};
	let cards = $derived(askAiCards(flow));
	let chat = $derived($isElectron ? $chatStatus : undefined);
	let missing = $derived(cards.map((card) => aiFor(card, chat, $chatModels)).map((at) => (at && at.setup !== 'checking' ? aiMissing(at.ai, at.setup) : null)).find(Boolean));
</script>

<label><input type="checkbox" class="switch" checked={flow.enabled} onclick={flip} aria-label="Enabled" />{@render children?.()}</label>
<ConfirmModal bind:open={asks} onconfirm={() => set(true)}>
	Turn on "{flow.name}"? {cards.length ? asksWhat(flow, chat, $chatModels) : ''}{missing ? ` ${missing}: the chat shows what to do.` : ''}
</ConfirmModal>

<style>
	label { display: flex; align-items: center; gap: 0.4rem; font-size: 0.8125rem; }
</style>
