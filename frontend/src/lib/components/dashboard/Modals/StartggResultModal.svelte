<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { StartggResult, StartggSet } from '$lib/models/types/startgg';
	import { SET_DONE, endings, resultOf, resultWords } from '$lib/utils/startgg';
	import { electronEmitter } from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	interface Props {
		/** The match whose result changes. null = closed. */
		set: StartggSet | null;
		/** What Froggi's own games say, when they are this match's. */
		ours?: StartggResult | null;
	}

	let { set = $bindable(), ours = null }: Props = $props();

	let winnerId: string | null = $state(null);
	let how: 'dq' | [number, number] | null = $state(null);
	let open = $state(false); // the match, on start.gg
	let picked = $state(false);
	/** As it was when the dialog opened: news from start.gg don't change what is picked. */
	let shown = $state<StartggSet | null>(null);
	const fill = (now: StartggSet | null) => {
		if (!now) return;
		shown = now;
		const start = ours ?? resultOf(now);
		how = start.dq ? 'dq' : (start.score ?? null);
		winnerId = ours?.winnerId ?? null;
		picked = !!ours?.winnerId;
		open = false;
	};

	let isOver = $derived(shown?.state === SET_DONE);
	let has = $derived(shown && isOver ? resultOf(shown) : null);
	let result = $derived((open ? { winnerId: null } : { winnerId, dq: how === 'dq' || !isOver, score: how === 'dq' || !isOver ? null : how }) as StartggResult);
	let same = $derived(!!has && !open && has.winnerId === winnerId && !!has.dq === !!result.dq && String(has.score) === String(result.score));
	const wins = (id: string) => {
		winnerId = id;
		picked = true;
		open = false;
	};
	/** "Kite" → the one who does get the match. */
	const other = (id: string) => shown!.entrants.find((e) => e.id !== id)!.id;

	const close = () => (set = null);
	const send = () => {
		$electronEmitter.emit('StartggCorrect', shown!.id, result);
		close();
	};

	watch(() => set, fill);
</script>

<Modal open={!!set} onclose={close}>
	{#if shown}
		<form class="dialog" onsubmit={prevent(send)}>
			<div>
				<p class="dialog-title">{shown.entrants.map((e) => e.name).join(' vs ')}</p>
				<p class="note">{[shown.round, has?.winnerId && `now ${resultWords(shown, has)}`].filter(Boolean).join(', ')}</p>
			</div>
			{#if isOver}
				<div class="labelled">
					<span class="note">Who won?</span>
					<div class="choices">
						{#each shown.entrants as { id, name } (id)}
							<button type="button" class="choice" aria-pressed={!open && winnerId === id} onclick={() => wins(id)}>{name}</button>
						{/each}
						<button type="button" class="choice" aria-pressed={open} onclick={() => { open = true; picked = true; }}>Nobody yet</button>
					</div>
				</div>
				{#if !open}
					<div class="labelled">
						<span class="note">Games</span>
						<div class="choices">
							{#each endings(shown.bestOf) as score (score.join())}
								<button type="button" class="choice" aria-pressed={String(how) === String(score)} onclick={() => (how = score)}>{score.join('-')}</button>
							{/each}
							<button type="button" class="choice" aria-pressed={how === 'dq'} onclick={() => (how = 'dq')}>DQ</button>
						</div>
					</div>
				{/if}
			{:else}
				<div class="labelled">
					<span class="note">Who is disqualified?</span>
					<div class="choices">
						{#each shown.entrants as { id, name } (id)}
							<button type="button" class="choice" aria-pressed={picked && winnerId === other(id)} onclick={() => wins(other(id))}>{name}</button>
						{/each}
					</div>
				</div>
			{/if}
			{#if picked}<p>{same ? 'start.gg has this result already' : `start.gg will say: ${resultWords(shown, result)}`}</p>{/if}
			<div class="dialog-actions">
				<button type="button" class="btn" onclick={close}>Cancel</button>
				<button class="btn btn-main" disabled={!picked || same}>Send to start.gg</button>
			</div>
		</form>
	{/if}
</Modal>

<style>
	p { overflow-wrap: anywhere; }
	.dialog-title { padding-right: 1rem; }
	.labelled { display: flex; flex-direction: column; gap: 0.35rem; }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
</style>
