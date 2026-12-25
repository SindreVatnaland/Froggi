<script lang="ts">
	import { onMount } from 'svelte';
	import { CHAT_AIS, CHAT_EFFORTS, type ChatAi, type ChatEffort } from '$lib/models/types/chat';
	import { showChat } from '$lib/components/chat/ChatPanel.svelte';
	import { aiCost, aiFor, aiMissing, effortOf, HIGH_EFFORTS, type AiPick, type AskAi } from '$lib/utils/askAi';
	import { chatModels, chatOpen, chatStatus, electronEmitter, isElectron } from '$lib/utils/store.svelte';

	/** Who answers an "Ask AI" card and how long it thinks, what an answer costs, and whether that AI is there. Only the computer knows the AIs. */
	interface Props {
		card: AskAi;
		onpick: (pick: AiPick) => void;
	}

	let { card, onpick }: Props = $props();

	const chosen = (e: Event) => (e.currentTarget as HTMLSelectElement).value;
	const pickModel = (e: Event) => {
		const [ai, ...model] = chosen(e).split(' ');
		onpick(ai ? { ai: ai as ChatAi, model: model.join(' ') } : { ai: undefined, model: undefined });
	};
	const pickEffort = (e: Event) => onpick({ effort: chosen(e) as ChatEffort });

	onMount(() => {
		if (!$isElectron) return;
		if ($chatStatus?.setup !== 'ready') $electronEmitter.emit('ChatRequest');
		$electronEmitter.emit('ChatModelsRequest');
	});

	let chat = $derived($isElectron ? $chatStatus : undefined);
	let at = $derived(aiFor(card, chat, $chatModels));
	let missing = $derived($isElectron && at ? aiMissing(at.ai, at.setup) : null);
	let ready = $derived($chatModels.filter(({ ai, setup, models }) => models.length && !aiMissing(ai, setup)));
	let chatModel = $derived(chat?.models.find((m) => m.id === chat?.model));
	let model = $derived(card.ai ? at?.models.find((m) => m.id === card.model) : chatModel);
	let isListed = $derived(ready.some(({ ai, models }) => ai === card.ai && models.some((m) => m.id === card.model)));
	let efforts = $derived(model?.efforts ?? []);
	let effort = $derived(effortOf(efforts, card.effort));
	let picked = $derived(card.ai ? `${card.ai} ${card.model ?? ''}` : '');

	// The models come in one AI after the other, and a browser goes back to the first choice when the chosen one is drawn anew.
	let modelField: HTMLSelectElement = $state()!, effortField: HTMLSelectElement = $state()!;
	$effect(() => {
		void [ready, efforts, isListed];
		if (modelField) modelField.value = picked;
		if (effortField) effortField.value = effort;
	});
</script>

{#if $isElectron}
	<label>Model
		<select class="field" bind:this={modelField} onchange={pickModel}>
			<option value="">Same as the chat{chatModel ? ` (${chatModel.name})` : ''}</option>
			{#each ready as { ai, models } (ai)}
				<optgroup label={CHAT_AIS[ai].name}>
					{#each models as { id, name } (id)}<option value="{ai} {id}">{name}</option>{/each}
				</optgroup>
			{/each}
			{#if card.ai && !isListed}<option value={picked}>{card.model || CHAT_AIS[card.ai].name}</option>{/if}
		</select>
	</label>
	{#if efforts.length}
		<label>Effort
			<select class="field" bind:this={effortField} onchange={pickEffort}>
				{#if !effort}<option value="">Standard effort</option>{/if}
				{#each efforts as e (e)}<option value={e}>{CHAT_EFFORTS[e]}</option>{/each}
			</select>
		</label>
	{/if}
	{#if HIGH_EFFORTS.includes(effort)}<div class="state"><span class="dot dot-warning"></span><span class="grow">Takes longer and uses much more. Low is usually enough.</span></div>{/if}
{:else}
	<p class="note">Model and effort are picked at the computer.</p>
{/if}
<p class="note">{aiCost(card, at)}.</p>
{#if $isElectron && at}
	<div class="state">
		{#if at.setup === 'checking'}<span class="note">One moment</span>
		{:else if missing}
			<span class="dot dot-warning"></span><span class="grow">{missing}</span>
			{#if !$chatOpen}<button class="btn" onclick={() => showChat(true)}>Set up</button>{/if}
		{:else}<span class="dot dot-ok"></span><span class="grow">{CHAT_AIS[at.ai].name} is ready</span>{/if}
	</div>
{/if}

<style>
	label { display: flex; flex-direction: column; gap: 0.25rem; color: var(--muted-color); }
	.state { display: flex; align-items: center; gap: 0.6rem; font-size: 0.8125rem; }
	.grow { flex: 1; min-width: 0; }
</style>
