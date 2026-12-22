<script lang="ts">
	/** What /usage shows: how much of the person's plan is used, or what this chat cost. The AI tells it with its answers. */
	import { CHAT_AIS, type ChatStatus } from '$lib/models/types/chat';
	import { electronEmitter } from '$lib/utils/store.svelte';

	export let status: ChatStatus;

	$: ai = CHAT_AIS[status.ai];
	$: details = status.hasKey ? ai.costPage : ai.usagePage;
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
			<span>{name}</span><span class="used">{used}% used</span>
			<div class="bar" role="meter" aria-label={name} aria-valuemin="0" aria-valuemax="100" aria-valuenow={used}><i class:nearly={used >= 90} style="width: {Math.min(100, used)}%" /></div>
			<small>Starts again {at(resetsAt)}</small>
		</div>
	{/each}
	<small>From {ai.name}'s answer, {at(status.usage.at)}</small>
{:else if status.ai === 'lm-studio'}
	<p>Free: {ai.name} runs on this computer.</p>
{:else if status.cost !== null}
	<p>This chat has cost <b>{status.cost > 0 && status.cost < 0.01 ? 'under $0.01' : `$${status.cost.toFixed(2)}`}</b>{status.hasKey ? ' on your API key' : ''}.</p>
{:else if status.hasKey && status.ai === 'chatgpt'}
	<p>OpenAI shows what your API key costs.</p>
{:else}
	<p>Shows up here after the next answer.</p>
{/if}
{#if details}<button class="link" on:click={() => $electronEmitter.emit('OpenUrl', details ?? '')}>Open {new URL(details).host}</button>{/if}

<style>
	.limit { display: grid; grid-template-columns: 1fr auto; gap: 0.2rem 0.75rem; width: 100%; }
	.used { font-variant-numeric: tabular-nums; }
	.bar { grid-column: 1 / -1; height: 0.4rem; border-radius: 1rem; background: color-mix(in srgb, var(--secondary-color) 14%, transparent); overflow: hidden; }
	.bar i { display: block; height: 100%; border-radius: 1rem; background: var(--secondary-color); }
	.bar .nearly { background: var(--danger-color); }
	small { font-size: 0.72rem; opacity: 0.6; }
</style>
