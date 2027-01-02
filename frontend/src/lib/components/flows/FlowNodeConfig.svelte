<script lang="ts">
	import { ChevronRight } from 'lucide-svelte';
	import { REPLAY_FORMATS, type FlowNode } from '$lib/models/types/flow';
	import { electronEmitter, localEmitter, obsConnection, overlays, froggiSettings, isElectron, secretAsk, secrets, sharedValues, startgg } from '$lib/utils/store.svelte';
	import { BUTTONS, cardAt, cardName, COMPARE_OPS, NUMBER_OPS, POST_BODIES, SCENES, SCENE_LABEL, SOURCES, STRIKE_PHASES, describe } from './flowOptions';
	import Pick from './Pick.svelte';
	import { hasNoBody, KEY_RE, nodeTexts, prettifyTemplate, SAMPLE_TOKENS, templateKeys, type valuesByCard } from '$lib/utils/flowEngine';
	import { formulaProblem } from '$lib/utils/formula';
	import { LIST_OPS, type ListField } from '$lib/utils/flowList';
	import { AI_KINDS, ASKS_AN_HOUR, MOST_AN_HOUR, type AiField } from '$lib/utils/askAi';
	import { beside, best, BEST_OF, bestIn, CHARACTERS, characterIn, LOOK_UPS, readyOf, versus, type BestOf } from '$lib/utils/lookUp';
	import { actionSchema, FIRES_WHEN, triggerSchema } from '$lib/utils/flowKeys';
	import InsertValues from './InsertValues.svelte';
	import FlowOutputModal from './FlowOutputModal.svelte';
	import AiPick from './AiPick.svelte';
	import AppAddress from './AppAddress.svelte';
	import LookUpTry from './LookUpTry.svelte';
	import RequestTry from './RequestTry.svelte';
	import KeyField, { activeKeyField, firstKeyField } from './KeyField.svelte';
	import { keyHtml, keyWords, type KeyNames } from './keyText';
	import StateKeysModal from './StateKeysModal.svelte';
	import SecretInput from '$lib/components/secrets/SecretInput.svelte';
	import { askChat } from '$lib/components/chat/ChatPanel.svelte';
	import ChatIcon from '$lib/components/chat/ChatIcon.svelte';
	import { siteOf } from '$lib/utils/secrets';
	import { isShared, sharedKey, sharedName } from '$lib/utils/sharedValues';
	import { isRepeat, REPEAT_UNITS, repeatCount, repeatUnit, type RepeatUnit } from '$lib/utils/repeats';
	import { watch } from '$lib/utils/watch.svelte';
	import { opens } from '$lib/utils/opens';

	// Edit one node's settings. The node object is edited in place, then `change` re-renders the canvas.
	interface Props {
		node: FlowNode;
		/** What this card calls its values (keyText.ts). */
		names: KeyNames;
		/** The values it gets from the cards before it, the nearest first (keysBefore), and by card (valuesByCard). */
		available?: string[];
		groups?: ReturnType<typeof valuesByCard>;
		/** List cards: the fields of a list's items. */
		listItemFields?: (list: string) => string[];
		/** A web request, before "Try it": its secrets may go where the person wrote them. */
		allow?: () => void;
		/** A flow keeps at least one When card. */
		canRemove?: boolean;
		onchange: () => void;
		ondelete: () => void;
	}

	let {
		node = $bindable(),
		names,
		available = [],
		groups = [],
		listItemFields = () => [],
		allow = () => {},
		canRemove = true,
		onchange,
		ondelete
	}: Props = $props();
	let stateOpen = $state(false);
	const insertKey = (key: string) => ($activeKeyField ?? firstKeyField())?.insert(key);
	let urlField: KeyField = $state()!;
	const pickSecret = () => {
		const field = $activeKeyField ?? urlField.field;
		secretAsk.set({ sites: site ? [site] : [], value: field.selected(), pick: (name) => field.insert(`secret.${name}`), back: field.focus });
	};
	// "What it hands on": the values the cards after this one can use.
	let outputOpen = $state(false);

	// List card "Add an item": its fields. Ask AI card: what it gets back.
	const addField = (field: ListField | AiField = { name: '', value: '' }) => {
		d.fields = [...(d.fields ?? []), field];
		changed();
	};
	const removeField = (index: number) => {
		d.fields = (d.fields ?? []).filter((_: unknown, k: number) => k !== index);
		changed();
	};
	const addHeader = (name = '', value = '') => {
		d.headers = [...(d.headers ?? []), { name, value }];
		changed();
	};
	const setMethod = (choice: string) => {
		d.method = choice === 'custom' ? 'PUT' : choice;
		changed();
	};
	const setAuth = (mode: string) => {
		d.oauth = mode === 'oauth' ? { tokenUrl: 'https://', clientId: '', clientSecret: '', scope: '', credentials: 'body' } : undefined;
		d.bearerToken = mode === 'bearer' ? '' : undefined;
		changed();
	};
	// Not bound to the card: a card without a file would get an empty one just by being opened.
	const setFile = () => (d.file = file.trim() ? file : undefined);
	const editDefault = (h: { name: string; value: string }) => addHeader(h.name, h.name === 'Authorization' ? `Bearer ${d.bearerToken}` : h.value);
	const removeHeader = (i: number) => {
		d.headers = d.headers.filter((_: unknown, j: number) => j !== i);
		changed();
	};
	const changed = () => onchange();
	/** "Share with all flows": the value gets another key, and a formula that counts on with it ("{{wins}} + 1") too. */
	const share = () => {
		const before = d.key, now = isShared(before) ? before.slice(7) : sharedKey(before ?? '');
		if (before && d.formula) d.formula = d.formula.replace(KEY_RE, (whole: string, key: string) => (key === before ? whole.replace(key, now) : whole));
		d.key = now;
		changed();
	};

	// Loose view of the config so one form covers every type (fields only render for matching types).
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	let d = $derived(node.data as any);
	/** What the card is about (Player, OBS…), and which of its events it is: that is the type in the flow. */
	let sources = $derived(node.kind === 'note' ? [] : SOURCES[node.kind]);
	let at = $derived(cardAt(node.kind, d));
	let fires = $derived(node.kind === 'trigger' ? at?.event.fires ?? FIRES_WHEN[node.data.type] : undefined);
	const become = (event: { make: () => unknown }) => {
		const { player, late, which } = d;
		const data = event.make() as Record<string, unknown>;
		if ('player' in data && player && at?.source.events.includes(event as never)) data.player = player;
		if (data.type === 'startggMatch') Object.assign(data, which && { which }, late && { late });
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		(node as any).data = data;
		if (data.type === 'lookUp') setLookUp(d);
		changed();
	};

	const MATCHES = [
		{ value: 'mine', label: 'The one on the Dashboard' },
		{ value: 'late', label: 'Also the one before it' },
		{ value: 'station', label: 'My station or stream' },
		{ value: 'all', label: 'All matches' },
	];
	/** Why a start.gg card would never fire. */
	let noMatch = $derived(
		!['startggMatch', 'resultConfirmed'].includes(d.type) || !$isElectron ? ''
		: !$startgg?.user || !$startgg.tournament ? 'Choose your tournament on the Dashboard first.'
		: d.what === 'called' && (d.which ?? 'mine') === 'mine' ? 'On the Dashboard it has started already. Pick My station or stream.'
		: d.which === 'station' && !$startgg.follow ? 'Choose your station or stream on the Dashboard first.'
		: '',
	);

	const players: { value: string; label: string }[] = [
		{ value: 'any', label: 'Any player' },
		{ value: 'current', label: 'You (current player)' },
		{ value: 'p1', label: 'Player 1' },
		{ value: 'p2', label: 'Player 2' },
	];
	const modes: { value: string; label: string; tip: string }[] = [
		{ value: 'local', label: 'Local', tip: 'Offline: consoles, LAN, tournament setups.' },
		{ value: 'direct', label: 'Direct', tip: 'Slippi online, direct connect code.' },
		{ value: 'teams', label: 'Teams (online)', tip: "Slippi's online Teams mode. For any doubles game (offline too) use Game format is Doubles." },
		{ value: 'unranked', label: 'Unranked', tip: 'Slippi online unranked.' },
		{ value: 'ranked', label: 'Ranked', tip: 'Slippi online ranked.' },
	];

	// The picture cards: which overlay, and where the picture goes.
	const titleOf = (id: string) => $overlays[id]?.title;
	const chooseFolder = () => {
		$localEmitter.once('FolderChosen', (folder) => {
			if (!folder) return;
			d.folder = folder;
			changed();
		});
		$electronEmitter.emit('FolderChoose', d.folder ?? '');
	};

	/** One that finds many comes with a list for them. */
	const setLookUp = ({ about, sql, key }: { about: string; sql: string; key?: string } = { about: '', sql: '' }) => {
		Object.assign(d, { about, sql: beside(sql, available), key: key ? d.key || key : LOOK_UPS.some((look) => look.key === d.key) ? undefined : d.key });
		changed();
	};

	const toggleMode = (mode: string) => {
		d.modes = d.modes.includes(mode) ? d.modes.filter((m: string) => m !== mode) : [...d.modes, mode];
		changed();
	};
	const toggleButton = (key: string) => {
		d.buttons = { ...d.buttons, [key]: !d.buttons?.[key] };
		changed();
	};
	/** Where a whole structure makes sense: "Insert all". */
	let whole = $derived(['httpPost', 'askAi', 'notify', 'log'].includes(d.type));
	/** The group "Insert a value" opens with. */
	let start = $state('');
	let file: string = $derived(d.file ?? '');
	let ready = $derived(d.type === 'lookUp' ? readyOf(d.sql) : -1);
	let showsSql = $state(false);
	/** The unit that was picked on a "Repeats" card: 60 seconds don't turn into a minute while somebody types. */
	let repeatIn = $state<RepeatUnit>();
	let site = $derived(d.type === 'httpPost' ? siteOf(d.url, $secrets) : null);
	// Node types with {{key}} fields show the key chips.
	let hasKeys = $derived(['httpPost', 'notify', 'log', 'compare', 'setHighlightVideo', 'setText', 'askAi', 'calculate', 'obsReplayBufferSettings', 'obsStopRecording', 'timer', 'cancelTimer', 'saveHighlight'].includes(d.type) || (d.type === 'list' && ['add', 'sort', 'filter', 'map', 'limit', 'limitPer'].includes(d.op)) || (d.type === 'lookUp' && showsSql));
	let listFormulaError = $derived(d.type === 'list' && d.formula?.trim() ? formulaProblem(d.formula, names.known) : null);
	/** "Set media" with a whole list in Show: its items say from where to where. */
	let playsList = $derived(d.type === 'setHighlightVideo' && !!names.list?.(d.path));
	let formulaError = $derived(d.type === 'calculate' ? formulaProblem(d.formula ?? '', names.known) : null);
	let pretty = $derived(d.type === 'httpPost' && d.body === 'custom' ? prettifyTemplate(d.template ?? '') : null);
	let output = $derived(node.kind === 'trigger' ? triggerSchema(node.data.type, SAMPLE_TOKENS) : node.kind === 'action' ? actionSchema(node.data as { type: string; key?: string }, listItemFields) : []);
	// What Froggi sends on its own (flowService.request) — shown so they can be edited (= overridden).
	let overridden = $derived(new Set(((d.headers ?? []) as { name: string }[]).map((h) => h.name.trim().toLowerCase())));
	let defaultHeaders = $derived(d.type !== 'httpPost' ? [] : [
		...(!hasNoBody(d.method) ? [{ name: 'Content-Type', value: d.file?.trim() ? 'multipart/form-data' : d.body !== 'custom' || pretty !== null ? 'application/json' : 'text/plain; charset=utf-8' }] : []),
		...(d.oauth ? [{ name: 'Authorization', value: 'Bearer {OAuth access token}' }] : d.bearerToken ? [{ name: 'Authorization', value: 'Bearer {token}' }] : []),
	].filter((h) => !overridden.has(h.name.toLowerCase())));
	// Method: POST / GET, or any other typed in (PUT, PATCH, DELETE…).
	let methodChoice = $derived(!d.method || /^(POST|GET)$/i.test(d.method) ? (d.method || 'POST').toUpperCase() : 'custom');
	// Auth: none / bearer token / OAuth client credentials (stored as bearerToken or oauth).
	let auth = $derived(d.oauth ? 'oauth' : d.bearerToken !== undefined ? 'bearer' : 'none');
	// Controller combos need Windows (Froggi reads the controller from Dolphin's memory) — the HOST's OS.
	let controllerSupported = $derived(($froggiSettings?.platform ?? (/windows/i.test(navigator.userAgent) ? 'win32' : '')) === 'win32');
	let obsScenes = $derived(($obsConnection?.scenes?.scenes ?? []).map((s) => s.sceneName));
	let obsSources = $derived([...new Set(($obsConnection?.items ?? []).map((i) => i.sourceName))]);
	let pictured = $derived(d.type === 'overlayPicture' ? Object.values($overlays).filter((o) => !o.deletedAt).sort((a, b) => a.title.localeCompare(b.title)) : []);

	// Seconds / counts may be formulas now — the text fields need text.
	// Older flows have numbers here.
	watch(() => [d.type, d.seconds, d.count], () => {
		if (d.type === 'timer' && typeof d.seconds === 'number') d.seconds = String(d.seconds);
		if (d.type === 'list' && typeof d.count === 'number') d.count = String(d.count);
	});
</script>

{#snippet several(label: string, field: 'key' | 'keys', placeholder: string)}
	<label>{label}<textarea class="field names" rows={Math.ceil((d[field]?.length || 1) / 34)} bind:value={d[field]} onkeydown={(e) => e.key === 'Enter' && e.preventDefault()} onchange={changed} {placeholder}></textarea></label>
{/snippet}

<!-- Its own name, or one under Values: every flow and every overlay has that one. -->
{#snippet saveAs(label: string, placeholder: string)}
	<label>{isShared(d.key) ? 'Name' : label}<input class="field" list={isShared(d.key) ? 'shared-names' : undefined} value={sharedName(d.key)} onchange={(e) => { d.key = isShared(d.key) ? sharedKey(e.currentTarget.value) : e.currentTarget.value; changed(); }} {placeholder} /></label>
	<datalist id="shared-names">{#each Object.keys($sharedValues.own) as name (name)}<option value={sharedName(`shared.${name}`)}></option>{/each}</datalist>
	<label class="live">Share with all flows<input type="checkbox" class="switch" checked={isShared(d.key)} onchange={share} /></label>
{/snippet}

<div class="config">
	<div class="flex items-center justify-between">
		<p class="heading mb-0">{node.kind === 'trigger' ? 'When' : node.kind === 'condition' ? 'And' : node.kind === 'note' ? 'Note' : 'Then'}</p>
		{#if $isElectron && node.kind !== 'note'}
			<button class="btn-quiet inline-flex items-center gap-1" onclick={() => askChat(`How do I use the "${cardName(node.kind, d)}" card here?`)}><ChatIcon size={16} /> Ask</button>
		{/if}
	</div>
	{#if node.kind === 'note'}
		<KeyField multiline ifEmpty={false} bind:value={d.text} {names} oninput={changed} placeholder="Write a note for this flow…" />
	{:else}
		<Pick
			label={node.kind === 'trigger' ? 'When' : node.kind === 'condition' ? 'And' : 'Then'}
			quiet
			value={at?.source.name ?? ''}
			options={sources.map(({ name, group, hint }) => { const off = name === 'Controller' && !controllerSupported; return { value: name, label: name, group, hint: off ? 'Windows only' : hint, disabled: off }; })}
			onpick={(name) => become(sources.find((s) => s.name === name)!.events[0])}
		/>
		{#if d.player !== undefined || ['damageTaken', 'stockLost', 'comboHits', 'sequence'].includes(d.type)}
			<Pick label="Who" value={d.player ?? 'any'} options={players.filter((p) => node.kind === 'trigger' || p.value !== 'any')} onpick={(who) => { d.player = who; changed(); }} />
		{/if}
		{#if d.type === 'resultConfirmed'}
			<Pick label="Which match" value={String(!!d.late)} options={[{ value: 'false', label: 'The one on the Dashboard' }, { value: 'true', label: 'Also the one before it' }]} onpick={(late) => { d.late = late === 'true' || undefined; changed(); }} />
		{/if}
		{#if d.type === 'startggMatch'}
			<Pick label="Which match" value={d.which === 'mine' && d.late ? 'late' : d.which ?? 'mine'} options={MATCHES} onpick={(which) => { d.which = which === 'late' ? 'mine' : which; d.late = which === 'late' || undefined; changed(); }} />
		{/if}
		{#if at && at.source.events.length > 1}
			<Pick label={node.kind === 'trigger' ? 'What happens' : node.kind === 'condition' ? 'What about it' : 'What to do'} value={String(at.source.events.indexOf(at.event))} options={at.source.events.map((e, i) => ({ value: String(i), label: e.label, e })).filter(({ e }) => !e.isOld || e === at.event)} onpick={(i) => become(at!.source.events[Number(i)])} />
		{/if}
		{#if fires && d.type !== 'appCall'}<p class="note">{fires}</p>{/if}
		{#if noMatch}<p class="note">{noMatch}</p>{/if}
	{/if}

	<!-- "Another app" has it under "What it sends". -->
	{#if d.type !== 'appCall' && (output.length || node.kind === 'trigger')}
		<button class="btn-quiet self-start" onclick={() => (outputOpen = true)}>What it hands on</button>
	{/if}

	{#if d.type === 'sceneChange' || d.type === 'scene'}
		<label>Scene
			<select class="field" bind:value={d.scene} onchange={changed}>
				{#if d.type === 'sceneChange'}<option value={undefined}>Any scene</option>{/if}
				{#each SCENES as scene}<option value={scene}>{SCENE_LABEL[scene]}</option>{/each}
			</select>
		</label>
	{/if}

	{#if d.type === 'appCall'}
		<AppAddress {node} onchange={changed} />
	{/if}
	{#if d.type === 'every'}
		{@const unit = repeatIn && d.seconds % REPEAT_UNITS[repeatIn] === 0 ? repeatIn : repeatUnit(d.seconds)}
		<div class="pair">
			<input class="field flex-1" type="number" min="1" aria-label="Every" value={d.seconds ? d.seconds / REPEAT_UNITS[unit] : ''} onchange={(e) => { repeatIn = unit; d.seconds = Math.round(Number(e.currentTarget.value) * REPEAT_UNITS[unit]); changed(); }} />
			<select class="field" aria-label="Unit" value={unit} onchange={(e) => { const next = e.currentTarget.value as RepeatUnit; d.seconds = Math.round((d.seconds / REPEAT_UNITS[unit]) * REPEAT_UNITS[next]); repeatIn = next; changed(); }}>
				{#each Object.keys(REPEAT_UNITS) as name (name)}<option value={name}>{name}s</option>{/each}
			</select>
		</div>
		{#if isRepeat(d.seconds)}<p class="note">{repeatCount(d.seconds)}</p>{/if}
	{/if}
	{#if d.type === 'setScene'}
		<label>Switch to
			<select class="field" bind:value={d.scene} onchange={changed}>
				{#each SCENES as scene}<option value={scene}>{SCENE_LABEL[scene]}</option>{/each}
			</select>
		</label>
	{/if}
	{#if d.type === 'timer'}
		<KeyField label="Seconds to wait" bind:value={d.seconds} {names} placeholder="10" onchange={changed} />
		<KeyField label="Name of the timer" bind:value={d.key} {names} placeholder="scene" onchange={changed} />
	{/if}
	{#if d.type === 'cancelTimer'}
		<KeyField label="Name of the timer" bind:value={d.key} {names} placeholder="scene" onchange={changed} />
	{/if}

	{#if d.type === 'controllerCombo'}
		<p class="note">Held together</p>
		<div class="choices">
			{#each BUTTONS as b (b.key)}
				<button class="choice" aria-pressed={!!d.buttons?.[b.key]} onclick={() => toggleButton(b.key)}>{b.label}</button>
			{/each}
		</div>
	{/if}

	{#if d.type === 'comboHits'}
		<label>How many<span class="inset pr-2"><input type="number" min="2" max="50" bind:value={d.hits} onchange={changed} />hits</span></label>
	{/if}
	{#if d.type === 'damageTaken'}
		<label>At least<span class="inset pr-2"><input type="number" min="0" bind:value={d.minDamage} onchange={changed} />%</span></label>
	{/if}
	{#if d.type === 'playerStocks' || d.type === 'playerPercent'}
		<div class="pair">
			<select class="field" bind:value={d.compare} onchange={changed}>
				{#each NUMBER_OPS as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
			</select>
			<input class="field flex-1" type="number" min="0" aria-label={d.type === 'playerPercent' ? 'Percent' : 'Stocks'} bind:value={d.value} onchange={changed} />
			{#if d.type === 'playerPercent'}<span class="self-center">%</span>{/if}
		</div>
		{@const empty = names.empty?.('state.players.1.percent')}
		{#if empty}<p class="note missing">Always No here: {empty.why}. "{empty.works}" would work.</p>{/if}
	{/if}

	{#if d.type === 'strikePhase'}
		<label>Phase
			<select class="field" bind:value={d.phase} onchange={changed}>
				{#each Object.entries(STRIKE_PHASES) as [value, label] (value)}<option {value}>{label}</option>{/each}
			</select>
		</label>
	{/if}
	{#if d.type === 'gameFormat'}
		<select class="field" bind:value={d.format} onchange={changed}>
			<option value="singles">Singles</option>
			<option value="doubles">Doubles</option>
		</select>
	{/if}
	{#if d.type === 'gameMode'}
		<div class="choices">
			{#each modes as m (m.value)}
				<button class="choice" aria-pressed={d.modes.includes(m.value)} title={m.tip} onclick={() => toggleMode(m.value)}>{m.label}</button>
			{/each}
		</div>
	{/if}

	{#if d.type === 'compare'}
		<KeyField bind:value={d.left} {names} placeholder="Choose a value" onchange={changed} />
		<select class="field" bind:value={d.op} onchange={changed}>
			{#each COMPARE_OPS as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
		</select>
		<KeyField bind:value={d.right} {names} placeholder="Type or choose a value" onchange={changed} />
	{/if}

	{#if d.type === 'setHighlightVideo'}
		{@render several('On the Media elements named', 'key', 'game, set')}
		<KeyField label="Show" ifEmpty={!playsList} bind:value={d.path} {names} placeholder={'{{file}}, a list or a link'} onchange={changed} />
		{#if playsList}
			<p class="note">Plays the whole list, over and over: each "file", from "start" to "end".</p>
		{:else}
			<div class="pair">
				<div>
					<KeyField label="From second" bind:value={d.start} {names} placeholder="start" onchange={changed} />
				</div>
				<div>
					<KeyField label="To second" bind:value={d.end} {names} placeholder="end" onchange={changed} />
				</div>
			</div>
		{/if}
	{/if}
	{#if d.type === 'setText'}
		{@render saveAs('On the texts named', 'title')}
		<KeyField label="Text" bind:value={d.text} {names} onchange={changed} />
		{#if !isShared(d.key) && (d.isLive || /\{\{\s*(state|shared)\./.test(d.text))}
			<label class="live">Keep it up to date<input type="checkbox" class="switch" bind:checked={d.isLive} onchange={changed} /></label>
		{/if}
		{#if d.isLive && !isShared(d.key)}<p class="note">Values from the game change on the overlay as the game does.</p>{/if}
	{/if}
	{#if d.type === 'askAi'}
		<KeyField label="Question" multiline rows={5} bind:value={d.question} {names} placeholder="What should your AI answer?" onchange={changed} />
		{#if /\{\{\s*state\s*[}?]/.test(d.question ?? '')}<p class="note">Everything about the game is long: about 2,000 tokens each time.</p>{/if}
		<p class="note">Its answer has</p>
		{#each d.fields ?? [] as f, i (i)}
			<div class="answer">
				<div class="pair">
					<input class="field field-name" bind:value={f.name} onchange={changed} placeholder="line" aria-label="Name" />
					<select class="field" bind:value={f.kind} onchange={changed} aria-label="Kind">
						{#each Object.entries(AI_KINDS) as [value, label] (value)}<option {value}>{label}</option>{/each}
					</select>
					<button class="btn-quiet self-center px-1" title="Remove" onclick={() => removeField(i)}>✕</button>
				</div>
				{#if f.kind === 'choice'}<input class="field" bind:value={f.choices} onchange={changed} placeholder="calm, close, wild" aria-label="What it can be" />{/if}
				<input class="field" bind:value={f.about} onchange={changed} placeholder="What goes there (optional)" aria-label="What goes there" />
			</div>
		{/each}
		<button class="btn-quiet self-start" onclick={() => addField({ name: '', kind: 'text' })}>+ Answer</button>
		<label>At most, in an hour<input class="field" type="number" min="1" max={MOST_AN_HOUR} bind:value={d.perHour} onchange={changed} placeholder={String(ASKS_AN_HOUR)} /></label>
		<AiPick card={d} onpick={(pick) => { Object.assign(d, pick); changed(); }} />
	{/if}
	{#if d.type === 'lookUp'}
		<label>What to look up
			<select class="field" value={ready} onchange={(e) => setLookUp(LOOK_UPS[Number(e.currentTarget.value)])}>
				{#each LOOK_UPS as look, i (look.label)}<option value={i}>{look.label}</option>{/each}
				<option value={-1}>Something else</option>
			</select>
		</label>
		{#if ready === 0}
			<label>Character
				<select class="field" value={characterIn(d.sql)} onchange={(e) => setLookUp(versus(e.currentTarget.value))}>
					{#each CHARACTERS as name (name)}<option>{name}</option>{/each}
				</select>
			</label>
		{:else if bestIn(d.sql)}
			<label>Which ones
				<select class="field" value={bestIn(d.sql)} onchange={(e) => setLookUp(best(e.currentTarget.value as BestOf))}>
					{#each BEST_OF as of (of)}<option>{of}</option>{/each}
				</select>
			</label>
			{#if d.key}<p class="note">"Set media" and Highlight Replay play its list {d.key}</p>{/if}
		{:else if ready < 0}
			<label>Name<input class="field" bind:value={d.about} onchange={changed} placeholder="Win rate on Battlefield" /></label>
			{#if $isElectron}<button class="btn inline-flex items-center gap-1 self-start" onclick={() => askChat(`Write the SQL for my "Look up in my games" card. It should look up: ${d.about}`)}><ChatIcon size={16} /> Let your AI write it</button>{/if}
		{/if}
		<LookUpTry sql={d.sql} all={!!d.key?.trim()} />
		<details class="headers" bind:open={showsSql}>
			<summary class="fold"><ChevronRight size={14} />SQL</summary>
			<KeyField multiline code rows={7} bind:value={d.sql} {names} placeholder="SELECT …" onchange={changed} />
			<label class="mt-2">Keep all rows in a list named<input class="field" bind:value={d.key} onchange={changed} placeholder="Optional" /></label>
		</details>
	{/if}
	{#if d.type === 'saveHighlight'}
		<KeyField label="Points" bind:value={d.score} {names} placeholder={'{{total}}'} onchange={changed} />
		<div class="pair">
			<div><KeyField label="First frame" bind:value={d.from} {names} placeholder={'{{startFrame}}'} onchange={changed} /></div>
			<div><KeyField label="Last frame" bind:value={d.to} {names} placeholder={'{{endFrame}}'} onchange={changed} /></div>
		</div>
		<KeyField label="Clip" bind:value={d.file} {names} placeholder={'{{file}}'} onchange={changed} />
		{#if d.file?.trim()}
			<div class="pair">
				<div><KeyField label="From second" bind:value={d.start} {names} placeholder="start" onchange={changed} /></div>
				<div><KeyField label="To second" bind:value={d.end} {names} placeholder="end" onchange={changed} /></div>
			</div>
		{/if}
		<a class="btn-quiet self-start" href="/obs/highlights">All highlights</a>
	{/if}
	{#if d.type === 'cleanUpClips'}
		<label>Keep them for (days)<input class="field" type="number" min="1" bind:value={d.days} onchange={changed} /></label>
		<p class="note">Never one with a star, in a list or on an overlay</p>
	{/if}
	{#if d.type === 'calculate'}
		{@render saveAs('Name', 'total')}
		<KeyField label="Formula" bind:value={d.formula} {names} placeholder={'{{damage}} * 2 + 50'} onchange={changed} />
		{#if formulaError}<p class="note error">{@html keyHtml(formulaError, names)}</p>{/if}
		<label>What it means<input class="field" bind:value={d.description} onchange={changed} placeholder="Optional" /></label>
	{/if}
	{#if d.type === 'setVideoVolume'}
		<label>Of the Media elements named<input class="field" bind:value={d.key} onchange={changed} placeholder="game" /></label>
		<label>Volume ({d.volume ?? 0}%)<input type="range" min="0" max="100" step="5" bind:value={d.volume} onchange={changed} /></label>
	{/if}
	{#if d.type === 'list'}
		{@render several('List', 'key', 'gameList, setList')}
		<label>Do
			<select class="field" bind:value={d.op} onchange={changed}>
				{#each LIST_OPS as o (o.value)}<option value={o.value}>{o.label}</option>{/each}
			</select>
		</label>
		{#if d.op === 'add'}
			{#each d.fields ?? [] as f, i (i)}
				<div class="pair">
					<input class="field field-name" bind:value={f.name} onchange={changed} placeholder="score" />
					<div><KeyField bind:value={f.value} {names} placeholder={'{{total}}'} onchange={changed} /></div>
					<button class="btn-quiet self-center px-1" title="Remove field" onclick={() => removeField(i)}>✕</button>
				</div>
			{/each}
			<button class="btn-quiet self-start" onclick={() => addField()}>+ Field</button>
		{:else if d.op === 'addList'}
			<label>The other list<input class="field" bind:value={d.from} onchange={changed} placeholder="gameList" /></label>
		{:else if d.op === 'sort' || d.op === 'filter' || d.op === 'map'}
			{#if d.op === 'map'}
				<label>Field<input class="field" bind:value={d.field} onchange={changed} placeholder="rank" /></label>
			{/if}
			<KeyField label={d.op === 'sort' ? 'Sort by' : d.op === 'filter' ? 'Keep items where' : 'Value'} bind:value={d.formula} {names} placeholder={d.op === 'filter' ? '{{item.score}} >= 40' : d.op === 'map' ? '{{item.score}} * 2' : '{{item.score}}'} onchange={changed} />
			{#if d.op === 'sort'}
				<label>Order
					<select class="field" bind:value={d.order} onchange={changed}>
						<option value="high">Highest first</option>
						<option value="low">Lowest first</option>
					</select>
				</label>
			{/if}
			{#if listFormulaError}<p class="note error">{@html keyHtml(listFormulaError, names)}</p>{/if}
		{:else if d.op === 'limit' || d.op === 'limitPer'}
			{#if d.op === 'limitPer'}
				<label>For each<input class="field" bind:value={d.field} onchange={changed} placeholder="game" /></label>
			{/if}
			<KeyField label="How many" bind:value={d.count} {names} placeholder="5" onchange={changed} />
		{/if}
		<label>What it holds<input class="field" bind:value={d.description} onchange={changed} placeholder="Optional" /></label>
	{/if}
	{#if d.type === 'clearValues'}
		{@render several('Names', 'keys', 'gameList, total')}
	{/if}
	{#if d.type === 'obsStopRecording'}
		<KeyField label="Name of the file" bind:value={d.fileName} {names} placeholder="As OBS names it" onchange={changed} />
	{/if}
	{#if d.type === 'obsReplayBufferSettings'}
		<div class="pair">
			<label>Seconds<input class="field" type="number" min="5" step="5" bind:value={d.seconds} onchange={changed} /></label>
			<label>Format
				<select class="field" bind:value={d.format} onchange={changed}>
					<option value={undefined}>No change</option>
					{#each Object.entries(REPLAY_FORMATS) as [value, label] (value)}<option {value}>{label}</option>{/each}
				</select>
			</label>
		</div>
		<KeyField label="File name starts with" bind:value={d.fileName} {names} placeholder={'Froggi {{state.match.id}} game {{state.match.gameNumber}}'} onchange={changed} />
		<p class="note">A change restarts the buffer, and what it held is lost.</p>
	{/if}
	{#if d.type === 'notify' || d.type === 'log'}
		<KeyField label="Message" bind:value={d.message} {names} onchange={changed} />
	{/if}

	{#if d.type === 'httpPost'}
		<div class="pair">
			<select class="field method" value={methodChoice} onchange={(e) => setMethod(e.currentTarget.value)}>
				<option value="POST">POST</option>
				<option value="GET">GET</option>
				<option value="custom">Another method</option>
			</select>
			{#if methodChoice === 'custom'}
				<input class="field method-custom" list="flow-methods" placeholder="PUT" bind:value={d.method} onchange={() => { d.method = (d.method ?? '').trim().toUpperCase(); changed(); }} />
				<datalist id="flow-methods"><option value="PUT"></option><option value="PATCH"></option><option value="DELETE"></option><option value="HEAD"></option><option value="OPTIONS"></option></datalist>
			{/if}
		</div>
		<KeyField bind:this={urlField} label="URL" secret bind:value={d.url} {names} placeholder="https://…" onchange={changed} />
		<label>Authentication
			<select class="field" value={auth} onchange={(e) => setAuth(e.currentTarget.value)}>
				<option value="none">None</option>
				<option value="bearer">Bearer token</option>
				<option value="oauth">OAuth 2 client credentials</option>
			</select>
		</label>
		{#if auth === 'bearer'}
			<!-- svelte-ignore a11y_label_has_associated_control -->
			<label>Token<SecretInput bind:value={d.bearerToken} sites={[site]} onchange={changed} /></label>
		{:else if auth === 'oauth'}
			<label>Token URL<input class="field" bind:value={d.oauth.tokenUrl} onchange={changed} placeholder="https://…/oauth2/token" /></label>
			<label>Client ID<input class="field" bind:value={d.oauth.clientId} onchange={changed} /></label>
			<!-- svelte-ignore a11y_label_has_associated_control -->
			<label>Client secret<SecretInput bind:value={d.oauth.clientSecret} sites={[siteOf(d.oauth.tokenUrl, $secrets), site]} onchange={changed} /></label>
			<label>Scope<input class="field" bind:value={d.oauth.scope} onchange={changed} placeholder="Optional" /></label>
			<label>Send ID and secret
				<select class="field" bind:value={d.oauth.credentials} onchange={changed}>
					<option value="body">In the request body</option>
					<option value="basic">As Basic auth</option>
				</select>
			</label>
		{/if}
		<details class="headers" use:opens={!!d.headers?.length}>
			<summary class="fold"><ChevronRight size={14} />Headers ({defaultHeaders.length + (d.headers?.length ?? 0)})</summary>
			{#each defaultHeaders as h (h.name)}
				<div class="header-row header-row--auto">
					<span class="h-name">{h.name}</span>
					<span class="h-value">{h.value}</span>
					{#if !(h.name === 'Authorization' && d.oauth) && !(h.name === 'Content-Type' && d.file?.trim())}<button class="btn-quiet" onclick={() => editDefault(h)}>Edit</button>{:else}<span></span>{/if}
				</div>
			{/each}
			{#each d.headers ?? [] as h, i}
				<div class="header-row">
					<input class="field" placeholder="Name" bind:value={h.name} onchange={changed} />
					<div><KeyField secret bind:value={h.value} {names} placeholder="Value" onchange={changed} /></div>
					<button class="btn-quiet px-1" title="Remove header" onclick={() => removeHeader(i)}>✕</button>
				</div>
			{/each}
			<button class="btn-quiet" onclick={() => addHeader()}>+ Header</button>
		</details>
		{#if !hasNoBody(d.method)}
			<label>Body
				<select class="field" bind:value={d.body} onchange={changed}>
					{#each POST_BODIES as b (b.value)}<option value={b.value}>{b.label}</option>{/each}
				</select>
			</label>
			{#if d.body === 'custom'}
				<KeyField bind:value={d.template} {names} multiline code rows={7} placeholder={'{ "who": "{{playerName}}", "percent": {{percent}} }'} onchange={changed} />
				{#if pretty !== null}
					{#if pretty !== d.template}<button class="btn self-start" onclick={() => { d.template = pretty; changed(); }}>Format JSON</button>{/if}
				{:else if /^\s*[{[]/.test(d.template ?? '')}
					<p class="note error">Not valid JSON yet. A value that is text needs quotes around it.</p>
				{/if}
			{/if}
			<KeyField label="File" bind:value={file} {names} placeholder="Optional" oninput={setFile} onchange={() => { setFile(); changed(); }} />
			<p class="note">A picture, clip or recording from a card before.</p>
		{/if}
		<label>Save the answer as<input class="field" bind:value={d.key} onchange={changed} placeholder="Optional" /></label>
		{#if d.key?.trim()}<RequestTry card={d} {names} {allow} onanswer={(shape) => { d.answer = shape; changed(); }} />{/if}
	{/if}

	{#if hasKeys}
		<InsertValues {groups} {names} used={nodeTexts(node).flatMap((text) => templateKeys(text))} {whole} onpick={insertKey} onsearch={(group = '') => { start = group; stateOpen = true; }} onsecret={d.type === 'httpPost' ? pickSecret : undefined} />
	{/if}
	{#if d.type === 'obsReplayBuffer'}
		<label>Replay buffer
			<select class="field" bind:value={d.active} onchange={changed}>
				<option value={true}>is on</option>
				<option value={false}>is off</option>
			</select>
		</label>
	{/if}
	{#if d.type === 'obsStreaming' || d.type === 'obsRecording'}
		<label>OBS
			<select class="field" bind:value={d.active} onchange={changed}>
				<option value={true}>{d.type === 'obsStreaming' ? 'is live' : 'is recording'}</option>
				<option value={false}>{d.type === 'obsStreaming' ? 'is not live' : 'is not recording'}</option>
			</select>
		</label>
	{/if}
	{#if d.type === 'obsScene' || d.type === 'obsSceneChange'}
		<label>{node.kind === 'action' ? 'Switch to' : 'Scene'}
			<input class="field" list="flow-obs-scenes" bind:value={d.sceneName} onchange={changed} placeholder={node.kind === 'trigger' ? 'Any scene' : ''} />
			<datalist id="flow-obs-scenes">{#each obsScenes as s}<option value={s}></option>{/each}</datalist>
		</label>
	{/if}
	{#if d.type === 'overlayPicture'}
		<label>Overlay
			<select class="field" bind:value={d.overlay} onchange={changed}>
				<option value="" disabled>Choose an overlay</option>
				{#each pictured as o (o.id)}<option value={o.id}>{o.title}</option>{/each}
			</select>
		</label>
		<label>Scene
			<select class="field" bind:value={d.scene} onchange={changed}>
				<option value={undefined}>The one on stream</option>
				{#each SCENES as scene}<option value={scene}>{SCENE_LABEL[scene]}</option>{/each}
			</select>
		</label>
	{/if}
	{#if d.type === 'obsPicture'}
		<label>Scene or source
			<input class="field" list="flow-obs-sources" placeholder="What viewers see" bind:value={d.source} onchange={changed} />
			<datalist id="flow-obs-sources">{#each [...obsScenes, ...obsSources] as s}<option value={s}></option>{/each}</datalist>
		</label>
	{/if}
	{#if d.type === 'overlayPicture' || d.type === 'obsPicture'}
		<div class="pair">
			<label>Save in<input class="field" placeholder="Pictures/Froggi" title={d.folder || undefined} bind:value={d.folder} onchange={changed} /></label>
			{#if $isElectron}<button class="btn self-end" onclick={chooseFolder}>Choose a folder</button>{/if}
		</div>
	{/if}
	{#if d.type === 'obsToggleSource'}
		<label>Source name<input class="field" bind:value={d.sourceName} onchange={changed} /></label>
	{/if}
	{#if d.type === 'obsVolume'}
		<label>Input name<input class="field" bind:value={d.inputName} onchange={changed} /></label>
		<label>Volume ({Math.round(d.volume * 100)}%)<input type="range" min="0" max="1" step="0.05" bind:value={d.volume} onchange={changed} /></label>
	{/if}

	{#if canRemove}
		<button class="btn-quiet mt-2 self-start" onclick={ondelete}>Delete card</button>
	{/if}
</div>

<StateKeysModal bind:open={stateOpen} {names} cards={groups} {whole} {start} onpick={insertKey} onclose={() => ($activeKeyField ?? firstKeyField())?.focus()} />
<FlowOutputModal bind:open={outputOpen} title={keyHtml(describe(node, titleOf, names), names)} firesWhen={fires} rows={output} />

<style>
	.config { display: flex; flex-direction: column; gap: 0.6rem; font-size: 0.8125rem; }
	label { display: flex; flex-direction: column; gap: 0.25rem; color: var(--muted-color); }
	.live { flex-direction: row; align-items: center; justify-content: space-between; }
	.pair { display: flex; align-items: start; gap: 0.4rem; }
	.pair > label, .pair > div { flex: 1; min-width: 0; }
	.pair > * + * :global(.if-empty), .header-row > * + * :global(.if-empty) { left: auto; }
	input[type='range'] { accent-color: var(--secondary-color); }
	.choice { max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
	.error { color: var(--danger-color); }
	.missing { color: var(--warning-ink); }
	.field-name { width: 6.5rem; flex: none; }
	.names { padding-block: 0.3rem; resize: none; field-sizing: content; overflow-wrap: anywhere; }
	.answer { display: flex; flex-direction: column; gap: 0.4rem; padding-left: 0.6rem; border-left: 1px solid var(--line-color); }
	.method { width: 7rem; }
	.method-custom { width: 6rem; }
	.headers[open] summary { margin-bottom: 0.3rem; }
	.header-row { display: grid; grid-template-columns: 6.5rem minmax(0, 1fr) auto; gap: 0.3rem; align-items: start; margin-bottom: 0.3rem; }
	.header-row--auto { align-items: center; color: var(--muted-color); font-family: monospace; font-size: 0.75rem; }
	.h-name, .h-value { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
</style>
