<script lang="ts">
	import { IRONMAN_CHARS, IRONMAN_CHAR_NAMES } from '$lib/models/types/ironman';
	import { watch } from '$lib/utils/watch.svelte';

	// Character grid + confirm bar for the striking phones. One pick (singles) or one per teammate
	// (doubles: `members` = the team's tags, lower port first). Confirm sends them all at once.
	interface Props {
		members?: string[];
		onconfirm: (picks: number[]) => void;
	}

	let { members = [], onconfirm }: Props = $props();

	let count = $derived(Math.max(1, members.length));
	let picks: (number | null)[] = $state([]);
	let active = $state(0);

	function tap(charId: number) {
		picks[active] = charId;
		const next = picks.findIndex((p) => p === null);
		if (next >= 0) active = next;
	}
	let ready = $derived(picks.length > 0 && picks.every((p) => p !== null));
	let anyPicked = $derived(picks.some((p) => p !== null));
	const confirm = () => ready && onconfirm(picks as number[]);
	const cancel = () => {
		picks = Array(count).fill(null);
		active = 0;
	};

	watch(() => count, (now) => {
		if (picks.length !== now) picks = Array(now).fill(null);
	});
</script>

{#if members.length > 1}
	<div class="member-row">
		{#each members as name, i}
			<button class="member" class:member--active={active === i} aria-pressed={active === i} onclick={() => (active = i)}>
				{#if picks[i] !== null}<img src="/image/characters/css/{picks[i]}.png" alt="" class="member-img" />{:else}<span class="member-empty">?</span>{/if}
				<span class="member-name">{name}</span>
			</button>
		{/each}
	</div>
{/if}

<div class="char-grid">
	{#each IRONMAN_CHARS as charId}
		<button class="char-btn" class:char-btn--pending={picks[active] === charId} onclick={() => tap(charId)} title={IRONMAN_CHAR_NAMES[charId]}>
			<img src="/image/characters/css/{charId}.png" alt={IRONMAN_CHAR_NAMES[charId]} class="char-btn-img" />
		</button>
	{/each}
</div>

{#if anyPicked}
	<div class="char-confirm-bar">
		{#each picks as p}
			{#if p !== null}<img src="/image/characters/css/{p}.png" alt="" class="char-confirm-img" />{/if}
		{/each}
		<div class="char-confirm-btns">
			<button class="btn btn-main" disabled={!ready} onclick={confirm}>{ready ? 'Confirm' : `Pick for ${members[active]}`}</button>
			<button class="btn" onclick={cancel}>Cancel</button>
		</div>
	</div>
{/if}

<style>
	.member-row { display: flex; gap: 0.5rem; }
	.member {
		flex: 1; display: flex; align-items: center; gap: 0.5rem; min-width: 0; padding: 0.375rem 0.625rem;
		border: 1px solid var(--line-color); border-radius: 0.375rem;
	}
	.member--active { border-color: var(--secondary-color); background: var(--tint-color); }
	/* As tall with a character as without one, or the grid below moves under the finger. */
	.member-img, .member-empty { width: 32px; height: 32px; }
	.member-img { object-fit: contain; }
	.member-empty { line-height: 32px; text-align: center; color: var(--muted-color); font-weight: 700; }
	.member-name { font-size: 0.8125rem; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	/* Square cells, in the middle as in the game, also the ones in the last row. All 26 fit on one screen: 6 beside each other on
	   a phone, 9 in a wide window, 13 on a phone that lies on its side. */
	.char-grid { --cols: 6; display: flex; flex-wrap: wrap; justify-content: center; gap: 0.35rem; width: 100%; max-width: 34rem; margin-inline: auto; }
	@media (min-width: 640px) { .char-grid { --cols: 9; max-width: 56rem; } }
	@media (orientation: landscape) and (max-height: 520px) { .char-grid { --cols: 13; max-width: 60rem; } }
	.char-btn { flex: 0 0 calc((100% - (var(--cols) - 1) * 0.35rem) / var(--cols) - 0.02px); aspect-ratio: 1; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.25rem; }
	.char-btn-img { width: 100%; height: 100%; object-fit: contain; display: block; }
	.char-btn:active, .char-btn--pending { border-color: var(--secondary-color); background: var(--tint-color); }
	.char-btn--pending { outline: 1px solid var(--secondary-color); }

	/* In sight also where the grid is taller than the phone: at the very bottom, over the page's own margin. */
	.char-confirm-bar {
		position: sticky; bottom: -0.75rem;
		display: flex; align-items: center; gap: 0.75rem; margin-top: 0.25rem; padding: 0.5rem 0.75rem;
		border: 1px solid var(--secondary-color); border-radius: 0.375rem; background: var(--primary-color);
	}
	.char-confirm-img { width: 48px; height: 48px; object-fit: contain; }
	.char-confirm-btns { display: flex; gap: 0.5rem; margin-left: auto; }
</style>
