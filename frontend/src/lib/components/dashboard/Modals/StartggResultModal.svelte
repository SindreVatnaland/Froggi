<script lang="ts">
	import Modal from '$lib/components/modal/Modal.svelte';
	import type { StartggResult, StartggSet } from '$lib/models/types/startgg';
	import { SET_DONE, endings, resultOf, resultWords } from '$lib/utils/startgg';
	import { electronEmitter } from '$lib/utils/store.svelte';

	/** The match whose result changes. null = closed. */
	export let set: StartggSet | null;
	/** What Froggi's own games say, when they are this match's. */
	export let ours: StartggResult | null = null;

	let winnerId: string | null = null;
	let how: 'dq' | [number, number] | null = null;
	let open = false; // the match, on start.gg
	let picked = false;
	/** As it was when the dialog opened: news from start.gg don't change what is picked. */
	let shown: StartggSet | null = null;
	const fill = (now: StartggSet | null) => {
		if (!now) return;
		shown = now;
		const start = ours ?? resultOf(now);
		how = start.dq ? 'dq' : (start.score ?? null);
		winnerId = ours?.winnerId ?? null;
		picked = !!ours?.winnerId;
		open = false;
	};
	$: fill(set);

	$: isOver = shown?.state === SET_DONE;
	$: has = shown && isOver ? resultOf(shown) : null;
	$: result = (open ? { winnerId: null } : { winnerId, dq: how === 'dq' || !isOver, score: how === 'dq' || !isOver ? null : how }) as StartggResult;
	$: same = !!has && !open && has.winnerId === winnerId && !!has.dq === !!result.dq && String(has.score) === String(result.score);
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
</script>

<Modal open={!!set} on:close={close}>
	{#if shown}
		<form class="dialog" on:submit|preventDefault={send}>
			<div>
				<p class="dialog-title">{shown.entrants.map((e) => e.name).join(' vs ')}</p>
				<p class="note">{[shown.round, has?.winnerId && `now ${resultWords(shown, has)}`].filter(Boolean).join(', ')}</p>
			</div>
			{#if isOver}
				<div class="labelled">
					<span class="note">Who won?</span>
					<div class="choices">
						{#each shown.entrants as { id, name } (id)}
							<button type="button" class="choice" aria-pressed={!open && winnerId === id} on:click={() => wins(id)}>{name}</button>
						{/each}
						<button type="button" class="choice" aria-pressed={open} on:click={() => { open = true; picked = true; }}>Nobody yet</button>
					</div>
				</div>
				{#if !open}
					<div class="labelled">
						<span class="note">Games</span>
						<div class="choices">
							{#each endings(shown.bestOf) as score (score.join())}
								<button type="button" class="choice" aria-pressed={String(how) === String(score)} on:click={() => (how = score)}>{score.join('-')}</button>
							{/each}
							<button type="button" class="choice" aria-pressed={how === 'dq'} on:click={() => (how = 'dq')}>DQ</button>
						</div>
					</div>
				{/if}
			{:else}
				<div class="labelled">
					<span class="note">Who is disqualified?</span>
					<div class="choices">
						{#each shown.entrants as { id, name } (id)}
							<button type="button" class="choice" aria-pressed={picked && winnerId === other(id)} on:click={() => wins(other(id))}>{name}</button>
						{/each}
					</div>
				</div>
			{/if}
			{#if picked}<p>{same ? 'start.gg has this result already' : `start.gg will say: ${resultWords(shown, result)}`}</p>{/if}
			<div class="dialog-actions">
				<button type="button" class="btn" on:click={close}>Cancel</button>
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
