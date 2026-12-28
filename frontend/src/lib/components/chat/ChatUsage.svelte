<script lang="ts">
	/** What /usage shows: how much of the person's plan is used, or what this chat cost. The AI tells it with its answers, Claude's program also when this opens. */
	import { onMount } from 'svelte';
	import { CHAT_AIS, type ChatStatus } from '$lib/models/types/chat';
	import { electronEmitter } from '$lib/utils/store.svelte';

	interface Props {
		status: ChatStatus;
	}

	let { status }: Props = $props();

	let ai = $derived(CHAT_AIS[status.ai]);
	onMount(() => void $electronEmitter.emit('ChatUsageRequest'));
	let details = $derived(status.hasKey ? ai.costPage : ai.usagePage);
	/** "17:52" today, else "Thu 24 Dec, 09:00". */
	const at = (ms: number) => {
		const date = new Date(ms);
		const time = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
		return date.toDateString() === new Date().toDateString() ? time : `${date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
	};
</script>

{#if status.usage}
	{#each status.usage.limits as { name, used, resetsAt } (name)}
		<div class="limit">
			<span>{name}</span><span class="used">{#if used >= 90}<span class="dot dot-danger"></span>{/if} {used}% used</span>
			<div class="bar" role="meter" aria-label={name} aria-valuemin="0" aria-valuemax="100" aria-valuenow={used}><i style="width: {Math.min(100, used)}%"></i></div>
			<span class="note">Starts again {at(resetsAt)}</span>
		</div>
	{/each}
	<span class="note">{status.ai === 'claude' ? 'Updated' : `From ${ai.name}'s answer,`} {at(status.usage.at)}</span>
{:else if status.ai === 'lm-studio'}
	<p>Free: {ai.name} runs on this computer.</p>
{:else if status.cost !== null}
	<p>This chat has cost <b>{status.cost > 0 && status.cost < 0.01 ? 'under $0.01' : `$${status.cost.toFixed(2)}`}</b>{status.hasKey ? ' on your API key' : ''}.</p>
{:else if status.hasKey && status.ai === 'chatgpt'}
	<p>OpenAI shows what your API key costs.</p>
{:else}
	<p>Shows up here after the next answer.</p>
{/if}
{#if details}<button class="btn-quiet" onclick={() => $electronEmitter.emit('OpenUrl', details ?? '')}>Open {new URL(details).host}</button>{/if}

<style>
	.limit { display: grid; grid-template-columns: 1fr auto; gap: 0.2rem 0.75rem; width: 100%; }
	.used { font-variant-numeric: tabular-nums; }
	.bar { grid-column: 1 / -1; height: 0.4rem; border-radius: 0.25rem; background: var(--line-color); overflow: hidden; }
	.bar i { display: block; height: 100%; background: var(--secondary-color); }
</style>
