<script lang="ts">
	import { ChevronDown, ChevronUp } from 'lucide-svelte';
	import Page from '$lib/components/Page.svelte';
	import KeyField from '$lib/components/flows/KeyField.svelte';
	import { keyHtml, PLAIN_NAMES } from '$lib/components/flows/keyText';
	import SecretInput from '$lib/components/secrets/SecretInput.svelte';
	import SecretLines from '$lib/components/secrets/SecretLines.svelte';
	import { electronEmitter, isElectron, localEmitter, pageAbout, secretAsk, secrets, webhookProfiles, webhooksEnabled } from '$lib/utils/store.svelte';
	import { ownSites, siteOf, storedWebhook, webhookProblems, webhookRequest, type WebRequest } from '$lib/utils/secrets';
	import { WebhookEvent, type WebhookProfile } from '$lib/models/types/webhook';
	import type { MessageEvents } from '$lib/utils/customEventEmitter';
	import { workAbout } from '$lib/utils/chatText';
	import { watch } from '$lib/utils/watch.svelte';
	import { onMount } from 'svelte';
	import { fly } from 'svelte/transition';

	const EVENT_LABELS: Record<WebhookEvent, string> = {
		[WebhookEvent.GameStart]: 'Game start',
		[WebhookEvent.GameEnd]: 'Game end',
		[WebhookEvent.GameScore]: 'Game score',
		[WebhookEvent.StrikeState]: 'Strike state',
		[WebhookEvent.RankChange]: 'Rank change',
		[WebhookEvent.PercentChange]: 'Percent change',
		[WebhookEvent.StockChange]: 'Stock change',
		[WebhookEvent.PlayerInfo]: 'Player info',
		[WebhookEvent.BingoUpdate]: 'Bingo update',
		[WebhookEvent.BingoBoardState]: 'Bingo board state',
		[WebhookEvent.IronManUpdate]: 'Iron Man update',
	};

	const RANK_PROFILE_OBJ = {
		rating: 1612.4,
		rank: 'Gold 2',
		wins: 42,
		losses: 38,
		totalGames: 80,
		leaderboardPlacement: null,
		characters: [{ characterId: 20, characterName: 'Falco', gameCount: 72 }],
	};

	const STAT_DIFF = (code: string, name: string, isCurrent: boolean, prev: number, curr: number) => ({
		connectCode: code,
		displayName: name,
		isCurrentPlayer: isCurrent,
		prev,
		current: curr,
		diff: Math.round((curr - prev) * 10) / 10,
	});

	const SCHEMAS_DATA: Record<WebhookEvent, unknown> = {
		[WebhookEvent.GameStart]: {
			eventName: 'GameStart',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				stage: { id: 8, name: "Yoshi's Story" },
				mode: 'ranked',
				matchId: 'mode.ranked-2026-...',
				gameNumber: 1,
				bestOf: 5,
				isTeams: false,
				players: [
					{ playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'ABC#123', displayName: 'Player 1' },
					{ playerIndex: 1, port: 2, characterId: 9, characterName: 'Marth', characterColor: 2, connectCode: 'XYZ#456', displayName: 'Player 2' },
				],
			},
		},
		[WebhookEvent.GameEnd]: {
			eventName: 'GameEnd',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: { score: [1, 0], stage: { id: 8, name: "Yoshi's Story" }, mode: 'ranked', gameEndMethod: 'game', lrasInitiatorIndex: null, timestamp: '2026-01-01T00:00:00.000Z' },
		},
		[WebhookEvent.GameScore]: {
			eventName: 'GameScore',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: [1, 0],
		},
		[WebhookEvent.StrikeState]: {
			eventName: 'StrikeState',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				p1Name: 'Player 1',
				p2Name: 'Player 2',
				bestOf: 5,
				score: { p1: 0, p2: 0 },
				gameNum: 1,
				phase: 'striking',
				starters: [
					{ id: 2, name: 'Fountain of Dreams' },
					{ id: 8, name: "Yoshi's Story" },
					{ id: 28, name: 'Dream Land N64' },
					{ id: 31, name: 'Battlefield' },
					{ id: 32, name: 'Final Destination' },
				],
				counterpicks: [{ id: 3, name: 'Pokémon Stadium' }],
				strikes: [{ id: 2, name: 'Fountain of Dreams' }],
				finalStage: null,
				currentStriker: 2,
				rps: { p1: null, p2: null, winner: null },
				characters: { p1: null, p2: null },
				dsrStages: { p1: [], p2: [] },
				lastWinner: null,
				games: [],
			},
		},
		[WebhookEvent.RankChange]: {
			eventName: 'RankChange',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				connectCode: 'ABC#123',
				displayName: 'Player 1',
				before: RANK_PROFILE_OBJ,
				after: { ...RANK_PROFILE_OBJ, rating: 1628.1, wins: 43, totalGames: 81 },
				diff: { rating: 15.7, wins: 1, losses: 0, rankChanged: false },
			},
		},
		[WebhookEvent.PercentChange]: {
			eventName: 'PercentChange',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				p1: STAT_DIFF('ABC#123', 'Player 1', true, 45.3, 67.8),
				p2: STAT_DIFF('XYZ#456', 'Player 2', false, 23.1, 28.9),
				currentPlayer: STAT_DIFF('ABC#123', 'Player 1', true, 45.3, 67.8),
			},
		},
		[WebhookEvent.StockChange]: {
			eventName: 'StockChange',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				p1: { connectCode: 'ABC#123', displayName: 'Player 1', isCurrentPlayer: true, current: 3, deathDirection: 'left' },
				p2: null,
				currentPlayer: { connectCode: 'ABC#123', displayName: 'Player 1', isCurrentPlayer: true, current: 3, deathDirection: 'left' },
			},
		},
		[WebhookEvent.PlayerInfo]: {
			eventName: 'PlayerInfo',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				p1: { playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'ABC#123', displayName: 'Player 1', rank: RANK_PROFILE_OBJ },
				p2: { playerIndex: 1, port: 2, characterId: 9, characterName: 'Marth', characterColor: 2, connectCode: 'XYZ#456', displayName: 'Player 2', rank: null },
				currentPlayer: { playerIndex: 0, port: 1, characterId: 20, characterName: 'Falco', characterColor: 0, connectCode: 'ABC#123', displayName: 'Player 1', rank: RANK_PROFILE_OBJ },
			},
		},
		[WebhookEvent.BingoUpdate]: {
			eventName: 'BingoUpdate',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				totalCheckedLocal: 3,
				totalCheckedOpponent: 2,
				latestUpdate: { instanceId: 'tile-0', label: 'Win 3 games', completedBy: 'local', reverted: false },
			},
		},
		[WebhookEvent.BingoBoardState]: {
			eventName: 'BingoBoardState',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				size: 3,
				tiles: [
					{ index: 0, row: 0, col: 0, instanceId: 'tile-0', label: 'Win 3 games',    completed: true,  completedBy: ['local'],              progress: 3, target: 3,  states: [] },
					{ index: 1, row: 0, col: 1, instanceId: 'tile-1', label: 'Win with Falco', completed: false, completedBy: [],                      progress: 0, target: 1,  states: [] },
					{ index: 2, row: 0, col: 2, instanceId: 'tile-2', label: '4-stock a game', completed: false, completedBy: ['opponent'],            progress: 0, target: 1,  states: ['frozen'] },
					{ index: 3, row: 1, col: 0, instanceId: 'tile-3', label: 'Win 5 games',    completed: false, completedBy: [],                      progress: 2, target: 5,  states: [] },
					{ index: 4, row: 1, col: 1, instanceId: 'tile-4', label: 'Star KO',        completed: true,  completedBy: ['local', 'opponent'],   progress: 1, target: 1,  states: [] },
					{ index: 5, row: 1, col: 2, instanceId: 'tile-5', label: 'Win off-stage',  completed: false, completedBy: [],                      progress: 0, target: 1,  states: [] },
					{ index: 6, row: 2, col: 0, instanceId: 'tile-6', label: 'SD a game',      completed: false, completedBy: [],                      progress: 0, target: 1,  states: [] },
					{ index: 7, row: 2, col: 1, instanceId: 'tile-7', label: 'Win on FD',      completed: false, completedBy: [],                      progress: 0, target: 1,  states: [] },
					{ index: 8, row: 2, col: 2, instanceId: 'tile-8', label: 'Win 10 stocks',  completed: false, completedBy: [],                      progress: 4, target: 10, states: [] },
				],
				localScore: 1,
				oppScore: 0,
				localName: 'Player 1',
				opponentName: 'Player 2',
				winner: null,
				hasWon: false,
				winCondition: '3',
				role: 'host',
			},
		},
		[WebhookEvent.IronManUpdate]: {
			eventName: 'IronManUpdate',
			timestamp: '2026-01-01T00:00:00.000Z',
			payload: {
				variant: 'standard',
				role: 'solo',
				localName: 'Player 1',
				opponentName: null,
				winner: null,
				pendingCarryStocks: null,
				roster: [
					{ characterId: 20, characterName: 'Falco', depleted: false, completed: false, stocksRemaining: 4, isActive: true },
					{ characterId: 2, characterName: 'Fox', depleted: true, completed: false, stocksRemaining: 0, isActive: false },
					{ characterId: 9, characterName: 'Marth', depleted: false, completed: false, stocksRemaining: 4, isActive: false },
				],
				currentCharacter: { characterId: 20, characterName: 'Falco', stocksRemaining: 4 },
				opponentRoster: null,
			},
		},
	};

	const SCHEMAS: Record<WebhookEvent, string> = Object.fromEntries(
		Object.entries(SCHEMAS_DATA).map(([k, v]) => [k, JSON.stringify(v, null, 2)]),
	) as Record<WebhookEvent, string>;

	const emptyProfile = (): WebhookProfile => ({
		id: '',
		name: '',
		url: '',
		enabled: true,
		authType: 'none',
		bearerToken: '',
		clientId: '',
		clientSecret: '',
		loginUrl: '',
		events: [],
	});

	let showModal = $state(false);
	let editingProfile: WebhookProfile = $state(emptyProfile());
	/** Its request as it was stored: what an AI put there, "Save" doesn't allow. */
	let before: WebRequest[] = $state([]);
	let deleteConfirmId: string | null = $state(null);
	let expandedSchema: WebhookEvent | null = $state(null);
	let testingId: string | null = $state(null);

	const openCreate = () => {
		editingProfile = emptyProfile();
		before = [];
		filled = undefined;
		showModal = true;
	};

	const openEdit = (profile: WebhookProfile) => {
		editingProfile = { ...profile, events: [...profile.events] };
		before = storedWebhook(profile);
		filled = undefined;
		showModal = true;
	};

	const closeModal = () => { showModal = false; };

	const save = () => {
		if (problems.length) return;
		if (!editingProfile.id) editingProfile.id = crypto.randomUUID();
		if ($isElectron) for (const { name, site } of ownSites([webhookRequest(editingProfile)], before, $secrets ?? [])) $electronEmitter.emit('SecretAllow', name, site);
		$electronEmitter.emit('SetWebhookProfile', editingProfile);
		showModal = false;
	};

	const remove = (id: string) => {
		$electronEmitter.emit('DeleteWebhookProfile', id);
		deleteConfirmId = null;
	};

	const toggleEnabled = (profile: WebhookProfile) => {
		$electronEmitter.emit('SetWebhookProfile', { ...profile, enabled: !profile.enabled });
	};

	const toggleGlobal = () => {
		$electronEmitter.emit('SetWebhooksEnabled', !$webhooksEnabled);
	};

	const toggleEvent = (event: WebhookEvent) => {
		const idx = editingProfile.events.indexOf(event);
		editingProfile.events = idx >= 0
			? editingProfile.events.filter((e) => e !== event)
			: [...editingProfile.events, event];
	};

	const toggleSchema = (event: WebhookEvent) => {
		expandedSchema = expandedSchema === event ? null : event;
	};

	const testProfile = async (id: string) => {
		testingId = id;
		$electronEmitter.emit('TestWebhookProfile', id);
		await new Promise((r) => setTimeout(r, 1200));
		testingId = null;
	};

	let problems = $derived(webhookProblems(editingProfile));
	/** Froggi's own window: an AI reads the open form and fills it in. What was there before, for Undo. */
	let filled: { by: string; before: Partial<WebhookProfile> } | undefined = $state.raw();
	onMount(() => {
		const emitter = $localEmitter;
		const fromAi: MessageEvents['WebhookFilled'] = ({ changes, by, isSaved }) => {
			if (!showModal) return;
			if (isSaved) return closeModal();
			const now = $state.snapshot(editingProfile) as WebhookProfile, keys = Object.keys(changes) as (keyof WebhookProfile)[];
			if (!keys.length) return;
			filled = { by, before: { ...Object.fromEntries(keys.map((key) => [key, now[key]])), ...filled?.before } };
			Object.assign(editingProfile, changes);
			before = [...before, ...storedWebhook($state.snapshot(editingProfile) as WebhookProfile)]; // "Save" doesn't allow what an AI put there
		};
		emitter.on('WebhookFilled', fromAi);
		return () => {
			emitter.off('WebhookFilled', fromAi);
			if ($isElectron) $electronEmitter.emit('WebhookEdit', null);
			pageAbout.set([]);
		};
	});
	const undoAi = () => {
		Object.assign(editingProfile, filled?.before);
		filled = undefined;
	};
	let telling: ReturnType<typeof setTimeout>;
	watch(() => (showModal ? JSON.stringify(editingProfile) : ''), (form) => {
		clearTimeout(telling);
		if ($isElectron) telling = setTimeout(() => $electronEmitter.emit('WebhookEdit', form ? JSON.parse(form) : null), form ? 300 : 0);
		pageAbout.set(form ? workAbout('open webhook form', { id: editingProfile.id || 'new', name: editingProfile.name, isUnsaved: true, isKept: $isElectron, missing: problems }) : []);
	});
	let site = $derived(siteOf(editingProfile.url, $secrets));
	/** Only secrets are filled in here, no values of a game. */
	const names = { ...PLAIN_NAMES, known: (key: string) => key.startsWith('secret.') };
	/** A private address, or the private part that is selected in it. */
	let urlField: KeyField = $state()!;
	const pickSecret = () => secretAsk.set({ sites: site ? [site] : [], value: urlField.field.selected(), pick: (name) => urlField.field.insert(`secret.${name}`), back: urlField.field.focus });
</script>

<Page>
	{#snippet actions()}
		<button class="btn btn-main" onclick={openCreate}>New profile</button>
	{/snippet}

	<div class="frame">
		<label class="row">
			<b class="grow">Send webhooks</b>
			<input type="checkbox" class="switch" checked={$webhooksEnabled} onchange={toggleGlobal} />
		</label>
		{#each $webhookProfiles as profile (profile.id)}
			<div class="row" in:fly|global={{ duration: 200, y: -8 }}>
				<div class="grow" class:off={!profile.enabled}>
					<b>{profile.name}</b>
					<span class="note address" data-secret>{@html keyHtml(profile.url)}</span>
					<div class="tags">
						{#each profile.events as event}
							<span class="tag">{EVENT_LABELS[event]}</span>
						{/each}
					</div>
					<SecretLines requests={[webhookRequest(profile)]} on={profile.enabled && $webhooksEnabled} />
				</div>
				{#if deleteConfirmId === profile.id}
					<button class="btn" onclick={() => (deleteConfirmId = null)}>Cancel</button>
					<button class="btn btn-main" onclick={() => remove(profile.id)}>Delete</button>
				{:else}
					<button class="btn-quiet" disabled={testingId === profile.id} onclick={() => testProfile(profile.id)}>{testingId === profile.id ? 'Sending…' : 'Test'}</button>
					<button class="btn-quiet" onclick={() => openEdit(profile)}>Edit</button>
					<button class="btn-quiet" onclick={() => (deleteConfirmId = profile.id)}>Delete</button>
				{/if}
				<input type="checkbox" class="switch" checked={profile.enabled} onchange={() => toggleEnabled(profile)} aria-label="Enabled" />
			</div>
		{:else}
			<p class="row note">No profiles yet</p>
		{/each}
	</div>

	<h2 class="heading">What each event sends</h2>
	<div class="frame">
		{#each Object.values(WebhookEvent) as event}
			{@const SvelteComponent = expandedSchema === event ? ChevronUp : ChevronDown}
			<button class="row" aria-expanded={expandedSchema === event} onclick={() => toggleSchema(event)}>
				<span class="grow"><b>{EVENT_LABELS[event]}</b></span>
				<SvelteComponent size={16} />
			</button>
			{#if expandedSchema === event}
				<pre class="schema" in:fly|global={{ duration: 150, y: -5 }}>{SCHEMAS[event]}</pre>
			{/if}
		{/each}
	</div>
</Page>

{#if showModal}
	<div class="modal-backdrop" onclick={(e) => e.target === e.currentTarget && closeModal()} role="presentation">
		<div class="dialog" style="overflow-y: auto;" in:fly|global={{ duration: 200, y: 20 }}>
			<p class="dialog-title">{editingProfile.id ? 'Edit profile' : 'New profile'}</p>

			<label class="part">
				<span class="note">Name</span>
				<input class="field" type="text" placeholder="My webhook" bind:value={editingProfile.name} />
			</label>

			<div class="part">
				<span class="note">URL</span>
				<KeyField bind:this={urlField} secret bind:value={editingProfile.url} {names} unknownNote="Webhooks only fill in secrets. For values of the game, make a flow." placeholder="https://example.com/webhook" />
				<button class="btn-quiet self-start" onclick={pickSecret}>Use a secret</button>
			</div>

			<div class="part">
				<span class="note">Auth</span>
				<div class="choices">
					<button class="choice" aria-pressed={editingProfile.authType === 'none'} onclick={() => (editingProfile.authType = 'none')}>None</button>
					<button class="choice" aria-pressed={editingProfile.authType === 'bearer'} onclick={() => (editingProfile.authType = 'bearer')}>Bearer token</button>
					<button class="choice" aria-pressed={editingProfile.authType === 'oauth2'} onclick={() => (editingProfile.authType = 'oauth2')}>OAuth2</button>
				</div>
			</div>

			{#if editingProfile.authType === 'bearer'}
				<div class="part" in:fly|global={{ duration: 150, x: 20 }}>
					<span class="note">Bearer token</span>
					<SecretInput placeholder="eyJ…" bind:value={editingProfile.bearerToken} sites={[site]} />
				</div>
			{:else if editingProfile.authType === 'oauth2'}
				<label class="part" in:fly|global={{ duration: 150, x: 20 }}>
					<span class="note">Login URL</span>
					<input class="field" type="url" placeholder="https://auth.example.com/oauth/token" bind:value={editingProfile.loginUrl} />
				</label>
				<label class="part">
					<span class="note">Client ID</span>
					<input class="field" type="text" placeholder="client_id" bind:value={editingProfile.clientId} />
				</label>
				<div class="part">
					<span class="note">Client secret</span>
					<SecretInput placeholder="client_secret" bind:value={editingProfile.clientSecret} sites={[siteOf(editingProfile.loginUrl, $secrets), site]} />
				</div>
			{/if}

			<div class="part">
				<span class="note">Events</span>
				<div class="events">
					{#each Object.values(WebhookEvent) as event}
						<label>
							<input type="checkbox" class="switch" checked={editingProfile.events.includes(event)} onchange={() => toggleEvent(event)} />
							<span>{EVENT_LABELS[event]}</span>
						</label>
					{/each}
				</div>
			</div>

			<SecretLines requests={[webhookRequest(editingProfile)]} {before} />
			{#if filled}
				<div class="ai">
					<b>{filled.by} filled in {Object.keys(filled.before).length} field{Object.keys(filled.before).length === 1 ? '' : 's'}</b>
					<button class="btn" onclick={undoAi}>Undo</button>
				</div>
			{/if}
			<div class="dialog-actions items-center">
				{#if problems.length}<p class="note mr-auto">Needs {problems.join(', ')}</p>{/if}
				<button class="btn" onclick={closeModal}>Cancel</button>
				<button class="btn btn-main" disabled={problems.length > 0} onclick={save}>Save</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.off { opacity: 0.45; }
	.address { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.tags { display: flex; flex-wrap: wrap; gap: 0.25rem; margin-top: 0.375rem; }
	.schema + .row { border-top: 1px solid var(--line-color); }
	.schema { padding: 0.75rem 0.875rem; overflow-x: auto; border-top: 1px solid var(--line-color); font-size: 0.75rem; user-select: text; }
	.modal-backdrop { position: fixed; inset: 0; z-index: 100; display: flex; align-items: center; justify-content: center; background: rgba(0, 0, 0, 0.5); }
	.ai { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
	.part { display: flex; flex-direction: column; gap: 0.25rem; }
	.events { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.8125rem; }
	.events label { display: flex; align-items: center; gap: 0.5rem; }
</style>
