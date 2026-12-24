<script lang="ts">
	import { afterUpdate, createEventDispatcher, onMount } from 'svelte';
	import { CHAT_AIS, CHAT_EFFORTS, type ChatAi, type ChatEffort } from '$lib/models/types/chat';
	import { showChat } from '$lib/components/chat/ChatPanel.svelte';
	import { aiCost, aiFor, aiMissing, effortOf, HIGH_EFFORTS, type AiPick, type AskAi } from '$lib/utils/askAi';
	import { chatModels, chatOpen, chatStatus, electronEmitter, isElectron } from '$lib/utils/store.svelte';

	/** Who answers an "Ask AI" card and how long it thinks, what an answer costs, and whether that AI is there. Only the computer knows the AIs. */
	export let card: AskAi;

	const dispatch = createEventDispatcher<{ pick: AiPick }>();
	const chosen = (e: Event) => (e.currentTarget as HTMLSelectElement).value;
	const pickModel = (e: Event) => {
		const [ai, ...model] = chosen(e).split(' ');
		dispatch('pick', ai ? { ai: ai as ChatAi, model: model.join(' ') } : { ai: undefined, model: undefined });
	};
	const pickEffort = (e: Event) => dispatch('pick', { effort: chosen(e) as ChatEffort });

	onMount(() => {
		if (!$isElectron) return;
		if ($chatStatus?.setup !== 'ready') $electronEmitter.emit('ChatRequest');
		$electronEmitter.emit('ChatModelsRequest');
	});

	$: chat = $isElectron ? $chatStatus : undefined;
	$: at = aiFor(card, chat, $chatModels);
	$: missing = $isElectron && at ? aiMissing(at.ai, at.setup) : null;
	$: ready = $chatModels.filter(({ ai, setup, models }) => models.length && !aiMissing(ai, setup));
	$: chatModel = chat?.models.find((m) => m.id === chat?.model);
	$: model = card.ai ? at?.models.find((m) => m.id === card.model) : chatModel;
	$: isListed = ready.some(({ ai, models }) => ai === card.ai && models.some((m) => m.id === card.model));
	$: efforts = model?.efforts ?? [];
	$: effort = effortOf(efforts, card.effort);
	$: picked = card.ai ? `${card.ai} ${card.model ?? ''}` : '';

	// The models come in one AI after the other, and a browser goes back to the first choice when the chosen one is drawn anew.
	let modelField: HTMLSelectElement, effortField: HTMLSelectElement;
	afterUpdate(() => {
		if (modelField) modelField.value = picked;
		if (effortField) effortField.value = effort;
	});
</script>

{#if $isElectron}
	<label>Model
		<select class="field" bind:this={modelField} on:change={pickModel}>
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
			<select class="field" bind:this={effortField} on:change={pickEffort}>
				{#if !effort}<option value="">Standard effort</option>{/if}
				{#each efforts as e (e)}<option value={e}>{CHAT_EFFORTS[e]}</option>{/each}
			</select>
		</label>
	{/if}
	{#if HIGH_EFFORTS.includes(effort)}<div class="state"><span class="dot dot-warning" /><span class="grow">Takes longer and uses much more. Low is usually enough.</span></div>{/if}
{:else}
	<p class="note">Model and effort are picked at the computer.</p>
{/if}
<p class="note">{aiCost(card, at)}.</p>
{#if $isElectron && at}
	<div class="state">
		{#if at.setup === 'checking'}<span class="note">One moment</span>
		{:else if missing}
			<span class="dot dot-warning" /><span class="grow">{missing}</span>
			{#if !$chatOpen}<button class="btn" on:click={() => showChat(true)}>Set up</button>{/if}
		{:else}<span class="dot dot-ok" /><span class="grow">{CHAT_AIS[at.ai].name} is ready</span>{/if}
	</div>
{/if}

<style>
	label { display: flex; flex-direction: column; gap: 0.25rem; color: var(--muted-color); }
	.state { display: flex; align-items: center; gap: 0.6rem; font-size: 0.8125rem; }
	.grow { flex: 1; min-width: 0; }
</style>
