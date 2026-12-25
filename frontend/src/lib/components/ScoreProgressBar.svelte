<script lang="ts">
	/** Who is how far, on the page and on stream (sized by the font size around it). `oppScore` is null alone. */
	interface Props {
		localScore: number;
		localName?: string;
		oppScore?: number | null;
		oppName?: string;
		target: number;
		localWinner?: boolean;
		oppWinner?: boolean;
		/** What somebody's chat is up to, beside the name. */
		localNote?: string;
		oppNote?: string;
		/** One row, and it is the friend's. */
		mine?: boolean;
	}

	let {
		localScore,
		localName = 'You',
		oppScore = null,
		oppName = 'Opponent',
		target,
		localWinner = false,
		oppWinner = false,
		localNote = '',
		oppNote = '',
		mine = true
	}: Props = $props();

	let rows = $derived([
		{ name: localName, score: localScore, won: localWinner, note: localNote, who: mine ? 'mine' : 'theirs' },
		...(oppScore === null ? [] : [{ name: oppName, score: oppScore, won: oppWinner, note: oppNote, who: 'theirs' }]),
	]);
</script>

<div class="scores">
	{#each rows as { name, score, won, note, who }}
		<div class:won>
			<p>
				<span class="name">{name}</span>
				<span class="said">{note}</span>
				<span class="count">{score}<span class="of">/{target}</span></span>
			</p>
			<div class="track"><div class="bar {who}" style="width:{target > 0 ? Math.min(100, (score / target) * 100) : 0}%"></div></div>
		</div>
	{/each}
</div>

<style>
	.scores { display: flex; flex-direction: column; gap: 0.5em; color: var(--secondary-color); }
	p { display: flex; align-items: baseline; gap: 0.5em; line-height: 1.4; }
	.name { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.won .name { font-weight: 800; }
	.said { flex: 1; min-width: 0; font-size: 0.85em; color: var(--muted-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.count { font-weight: 700; font-variant-numeric: tabular-nums; }
	.of { font-weight: 400; color: var(--muted-color); }
	.track { height: 0.6em; overflow: hidden; border: 1px solid var(--secondary-color); border-radius: 1em; }
	.bar { height: 100%; background: var(--accent-color); transition: width 0.5s ease-out; }
	.theirs { background: var(--line-color); }
</style>
