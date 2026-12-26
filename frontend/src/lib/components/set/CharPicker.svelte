<script lang="ts">
	import { watch } from '$lib/utils/watch.svelte';

	// Character grid + confirm bar for the striking phones. One pick (singles) or one per teammate
	// (doubles: `members` = the team's tags, lower port first). Confirm sends them all at once.
	interface Props {
		members?: string[];
		onconfirm: (picks: number[]) => void;
	}

	let { members = [], onconfirm }: Props = $props();

	const MELEE_CHARS = [
		22,  8,  7,  5, 12, 17,  1,  0, 25, // Dr.Mario Mario Luigi Bowser Peach Yoshi DK Falcon Ganon
		20,  2, 11, 14,  4, 16, 18,  6, 21, // Falco Fox Ness ICs Kirby Samus Zelda Link Y.Link
		24, 13, 15, 10,  3,  9, 23,          // Pichu Pikachu Puff Mewtwo G&W Marth Roy
	];
	const CHAR_NAMES: Record<number, string> = {
		0:'C. Falcon',1:'Donkey Kong',2:'Fox',3:'Mr. Game & Watch',4:'Kirby',5:'Bowser',6:'Link',
		7:'Luigi',8:'Mario',9:'Marth',10:'Mewtwo',11:'Ness',12:'Peach',
		13:'Pikachu',14:'Ice Climbers',15:'Jigglypuff',16:'Samus',17:'Yoshi',
		18:'Zelda',19:'Sheik',20:'Falco',21:'Young Link',22:'Dr. Mario',
		23:'Roy',24:'Pichu',25:'Ganondorf',
	};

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
	{#each MELEE_CHARS as charId}
		<button class="char-btn" class:char-btn--pending={picks[active] === charId} onclick={() => tap(charId)} title={CHAR_NAMES[charId]}>
			<img src="/image/characters/css/{charId}.png" alt={CHAR_NAMES[charId]} class="char-btn-img" />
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

	/* Square cells; the column count follows the orientation so all 26 fit on one screen:
	   portrait 6 wide (big icons), landscape 13 wide (two rows). */
	.char-grid { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 0.35rem; max-width: 34rem; }
	@media (orientation: landscape) { .char-grid { grid-template-columns: repeat(13, minmax(0, 1fr)); max-width: 60rem; } }
	.char-btn { aspect-ratio: 1; overflow: hidden; border: 1px solid var(--line-color); border-radius: 0.25rem; }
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
