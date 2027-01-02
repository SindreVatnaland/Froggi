<script lang="ts">
	import { PHONE_ABILITIES, type PhoneAbility } from '$lib/models/types/chat';
	import { canDrawInGame } from '$lib/utils/inGame';
	import { prevent } from '$lib/utils/prevent';
	import { copyText } from '$lib/utils/copyText';
	import { ChevronDown } from 'lucide-svelte';
	import Page from '$lib/components/Page.svelte';
	import TailscaleUp from '$lib/components/TailscaleUp.svelte';
	import SetupStep from '$lib/components/settings/SetupStep.svelte';
	import CopyAssistantInstructions from '$lib/components/CopyAssistantInstructions.svelte';
	import { showChat } from '$lib/components/chat/ChatPanel.svelte';
	import PhoneAsks from '$lib/components/chat/PhoneAsks.svelte';
	import SecretUrl from '$lib/components/SecretUrl.svelte';
	import FeedbackForm from '$lib/components/settings/FeedbackForm.svelte';
	import GameHistorySettings from '$lib/components/settings/GameHistorySettings.svelte';
	import GamePrograms from '$lib/components/settings/GamePrograms.svelte';
	import McpConnections from '$lib/components/settings/McpConnections.svelte';
	import { notifications } from '$lib/components/notification/Notifications.svelte';
	import { changePassword } from '$lib/components/auth/access';
	import Locked from '$lib/components/auth/Locked.svelte';
	import Unlock from '$lib/components/auth/Unlock.svelte';
	import { AutoUpdaterStatus } from '$lib/models/enum';
	import { waitingRow } from '$lib/utils/waitingRow';
	import {
		authorizationKey,
		autoUpdater,
		chatDevices,
		chatOpen,
		electronEmitter,
		froggiSettings,
		isAuthorized,
		isElectron,
		remoteAccess,
		tailscaleStatus,
		ngrokStatus,
	} from '$lib/utils/store.svelte';
	import { watch } from '$lib/utils/watch.svelte';

	let authKey: string = $state($authorizationKey);
	// The host's key can arrive after the page opened — follow it until the user types.
	let authKeyEdited = $state(false);

	const setKey = async () => {
		const key = authKey.trim();
		authKeyEdited = false;
		if ($isElectron) {
			authorizationKey.set(key);
			$electronEmitter.emit('AuthorizationKeyUpdate', key);
			return notifications.success('Password saved', 1500);
		}
		const result = await changePassword(key);
		if (result === 'noAnswer') notifications.danger('No answer. Is Froggi running?', 3000);
		else if (result !== 'ok' || $authorizationKey !== key) notifications.danger('The password was not changed', 3000);
		else notifications.success('Password saved', 1500);
	};

	// A readable random password (no ambiguous characters), saved at once.
	const generateKey = () => {
		const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
		authKey = Array.from(crypto.getRandomValues(new Uint32Array(10)), (n) => chars[n % chars.length]).join('');
		return setKey();
	};

	/** What the version's tag says; nothing while it looks or downloads. */
	const UPDATE: Partial<Record<AutoUpdaterStatus, { look: string; says: string }>> = {
		[AutoUpdaterStatus.UpToDate]: { look: 'tag-ok', says: 'Up to date' },
		[AutoUpdaterStatus.UpdateAvailable]: { look: 'tag-warning', says: 'Update ready' },
		[AutoUpdaterStatus.DownloadComplete]: { look: 'tag-warning', says: 'Ready to install' },
	};
	let update = $derived(UPDATE[$autoUpdater.status]);

	const UPDATE_STEP: Partial<Record<AutoUpdaterStatus, { does: string; topic: 'AutoUpdaterDownloadUpdate' | 'AutoUpdaterInstall' }>> = {
		[AutoUpdaterStatus.UpdateAvailable]: { does: 'Update', topic: 'AutoUpdaterDownloadUpdate' },
		[AutoUpdaterStatus.DownloadComplete]: { does: 'Install', topic: 'AutoUpdaterInstall' },
	};
	let updateStep = $derived($isElectron ? UPDATE_STEP[$autoUpdater.status] : undefined);
	const updateWaits = waitingRow();

	const saveLogs = () => $electronEmitter.emit('LogsSave');
	const copyLogs = () => $electronEmitter.emit('LogsCopy');

	/** Since when a phone may use the chat: "today", else "Dec 20, 2026". */
	/** With the time: one phone can be there twice, in the browser and as an app, with the same name. */
	const since = (ms: number) => `${new Date(ms).toDateString() === new Date().toDateString() ? 'today' : new Date(ms).toLocaleDateString([], { dateStyle: 'medium' })}, ${new Date(ms).toLocaleTimeString([], { timeStyle: 'short' })}`;
	const toggleBeta = () => $electronEmitter.emit('BetaOptIn', !$froggiSettings.betaOptIn);
	const setCloseAction = (action: 'minimize' | 'quit' | null) => $electronEmitter.emit('SetCloseAction', action);
	let hasPublicLink = $derived(!!($remoteAccess?.tailscale || $remoteAccess?.ngrok));
	const toggleWatchLive = () => $electronEmitter.emit('SetDiscordWatchLive', $froggiSettings?.discordWatchLive !== true);
	const toggleDiscord = () => $electronEmitter.emit('SetDiscordStatusEnabled', $froggiSettings?.discordStatusEnabled === false);
	const toggleCrashReports = () => $electronEmitter.emit('SetCrashReportsEnabled', !($froggiSettings?.crashReportsEnabled === true));
	const toggleMcpRead = () => $electronEmitter.emit('SetMcpReadEnabled', !($froggiSettings?.mcpReadEnabled === true));
	const toggleMcpWrite = () => $electronEmitter.emit('SetMcpWriteEnabled', !($froggiSettings?.mcpWriteEnabled === true));
	const toggleWeb = () => $electronEmitter.emit('SetWebWithoutAsking', !($froggiSettings?.webWithoutAsking === true));
	const toggleMcpTailscale = () => $electronEmitter.emit('SetMcpTailscaleEnabled', !($froggiSettings?.mcpTailscaleEnabled === true));
	const toggleAutoInject = () => $electronEmitter.emit('SetAutoInjectEnabled', !($froggiSettings?.autoInjectEnabled === true));
	// Injection is Windows-only (the Electron renderer's user agent names the OS).
	const closeActionOptions: { value: 'minimize' | 'quit' | null; label: string }[] = [
		{ value: null, label: 'Ask' },
		{ value: 'minimize', label: 'Minimize' },
		{ value: 'quit', label: 'Quit' },
	];

	const refreshRemoteAccess = () => $electronEmitter.emit('RemoteAccessRefresh');
	let tsCopied = $state(false);
	let ngrokCopied = $state(false);
	const copyTsUrl = async () => {
		if (!$remoteAccess.tailscale) return;
		await copyText($remoteAccess.tailscale);
		tsCopied = true;
		setTimeout(() => (tsCopied = false), 2000);
	};
	const copyNgrokUrl = async () => {
		const url = $remoteAccess.ngrok;
		if (!url) return;
		await copyText(url);
		ngrokCopied = true;
		setTimeout(() => (ngrokCopied = false), 2000);
	};

	let tsInstalled = $derived($tailscaleStatus?.installed ?? false);
	let tsAuthenticated = $derived($tailscaleStatus?.authenticated ?? false);
	// Bound to its switch, which goes back by itself when it didn't work: every status sets this again.
	let tsFunnelActive = $derived($tailscaleStatus?.funnelActive ?? false);

	const toggleTailscaleFunnel = () => $electronEmitter.emit('TailscaleFunnel', tsFunnelActive);
	const openTailscaleDownload = () => $electronEmitter.emit('OpenUrl', 'https://tailscale.com/download');

	let ngrokInstalled = $derived($ngrokStatus?.installed ?? false);
	let ngrokAuthenticated = $derived($ngrokStatus?.authenticated ?? false);
	let ngrokRunning = $derived($ngrokStatus?.running ?? false);
	let ngrokInstallMethod = $derived($ngrokStatus?.installMethod ?? 'download');

	// A link that is open needs the password. A setup only waits once it is begun, and one of the two is enough.
	const passwordWaits = waitingRow();
	let begun = $derived(tsAuthenticated || ngrokAuthenticated ? '' : tsInstalled ? 'tailscale' : ngrokInstalled ? 'ngrok' : '');
	const stepWaits = waitingRow();

	const INSTALL_LABELS: Record<string, string> = {
		brew: 'Install with Homebrew', winget: 'Install with winget',
		choco: 'Install with Chocolatey', scoop: 'Install with Scoop',
		snap: 'Install with Snap', download: 'Download ngrok',
	};
	const INSTALL_CMDS: Record<string, string> = {
		brew: 'brew install ngrok/ngrok/ngrok',
		winget: 'winget install ngrok.ngrok',
		choco: 'choco install ngrok',
		scoop: 'scoop install ngrok',
		snap: 'snap install ngrok',
	};

	let ngrokAuthtoken = $state('');
	let ngrokEditToken = $state(false);
	const applyAuthtoken = () => {
		if (!ngrokAuthtoken.trim()) return;
		$electronEmitter.emit('NgrokSetAuthtoken', ngrokAuthtoken.trim());
		ngrokAuthtoken = '';
		ngrokEditToken = false;
	};
	const installNgrok = () => $electronEmitter.emit('NgrokInstall');
	const toggleNgrok = () => ngrokRunning
		? $electronEmitter.emit('NgrokStop')
		: $electronEmitter.emit('NgrokStart');
	const openNgrokAuthUrl = () => $electronEmitter.emit('OpenUrl', 'https://dashboard.ngrok.com/get-started/your-authtoken');

	watch(() => [authKeyEdited, $authorizationKey] as const, ([edited, key]) => {
		if (!edited) authKey = key;
	});
	watch(() => (updateStep ? 1 : 0), updateWaits.set);
	watch(() => ($isElectron && !$authorizationKey && (tsFunnelActive || ngrokRunning) ? 2 : 0), passwordWaits.set);
	watch(() => (begun ? 1 : 0), stepWaits.set);
</script>

<Page>
	<div class="head first">
		<h2 class="heading" id="host-password">Host password</h2>
		{#if $isElectron && $authorizationKey}<span class="tag tag-ok">Set</span>{/if}
	</div>
	<div class="frame">
		{#if $isAuthorized}
			{#if $isElectron && !$authorizationKey}<p class="row" class:row-waits={$passwordWaits}>{#if !$passwordWaits}<span class="dot dot-warning"></span>{/if} Set one to control Froggi from your phone</p>{/if}
			<form class="row" class:row-waits={$passwordWaits} onsubmit={prevent(setKey)}>
				<input
					class="field grow"
					type="text"
					data-secret
					aria-label="Host password"
					placeholder="Host password"
					autocapitalize="off"
					autocomplete="off"
					spellcheck="false"
					bind:value={authKey}
					oninput={() => (authKeyEdited = true)}
				/>
				<button class="btn" type="button" onclick={generateKey}>Generate</button>
				<button class="btn btn-main" disabled={!$isElectron && !authKey.trim()}>Save</button>
			</form>
		{:else}
			<div class="row"><Unlock /></div>
		{/if}
	</div>

	<Locked>
	<h2 class="heading">Updates</h2>
	<div class="frame">
		<div class="row" class:row-waits={$updateWaits}>
			<span class="grow"><b>Version</b><span class="note">{$froggiSettings?.version ?? ''}</span></span>
			{#if update}<span class="tag {$updateWaits ? '' : update.look}">{update.says}</span>{/if}
			{#if updateStep}<button class="btn" class:btn-main={$updateWaits} onclick={() => updateStep && $electronEmitter.emit(updateStep.topic)}>{updateStep.does}</button>{/if}
		</div>
		<label class="row">
			<span class="grow"><b>Get beta releases</b></span>
			<input type="checkbox" class="switch" checked={$froggiSettings?.betaOptIn} onchange={toggleBeta} />
		</label>
		{#if $isElectron && $froggiSettings?.inApps === false}
			<div class="row">
				<span class="grow"><b>Froggi among your apps</b><span class="note">With its icon in the menu</span></span>
				<button class="btn" onclick={() => $electronEmitter.emit('AddToApps')}>Add</button>
			</div>
		{/if}
		<div class="row">
			<span class="grow"><b>When you close the window</b></span>
			<div class="choices">
				{#each closeActionOptions as opt}
					<button class="choice" aria-pressed={($froggiSettings?.closeAction ?? null) === opt.value} onclick={() => setCloseAction(opt.value)}>{opt.label}</button>
				{/each}
			</div>
		</div>
	</div>

	<h2 class="heading">Privacy</h2>
	<div class="frame">
		<label class="row">
			<span class="grow"><b>Show your game on Discord</b><span class="note">Mode, stage, both players, score and rank</span></span>
			<input type="checkbox" class="switch" checked={$froggiSettings?.discordStatusEnabled !== false} onchange={toggleDiscord} />
		</label>
		{#if hasPublicLink || $froggiSettings?.discordWatchLive}
			<label class="row">
				<span class="grow"><b>"Watch live" on Discord</b><span class="note">{hasPublicLink ? 'Everyone who sees your profile can open your Froggi and look around' : 'Comes back with your public link'}</span></span>
				<input type="checkbox" class="switch" checked={$froggiSettings?.discordWatchLive === true} disabled={$froggiSettings?.discordStatusEnabled === false} onchange={toggleWatchLive} />
			</label>
		{:else}
			<div class="row">
				<span class="grow"><b>"Watch live" on Discord</b><span class="note">Friends open your live game from your profile. Needs a public link</span></span>
				<a class="btn" href="#remote-access">Set up</a>
			</div>
		{/if}
		<label class="row">
			<span class="grow"><b>Send crash reports</b><span class="note">Errors and recent logs. Names, codes and passwords are taken out</span></span>
			<input type="checkbox" class="switch" checked={$froggiSettings?.crashReportsEnabled === true} onchange={toggleCrashReports} />
		</label>
	</div>

	{#if $isElectron}
		<GamePrograms />

		<h2 class="heading">In the game</h2>
		<div class="frame">
			<label class="row">
				<span class="grow"><b>Overlays in the game come back every time</b></span>
				{#if canDrawInGame($froggiSettings?.platform)}
					<input type="checkbox" class="switch" checked={$froggiSettings?.autoInjectEnabled === true} onchange={toggleAutoInject} />
				{:else}
					<span class="tag">Windows and Linux</span>
				{/if}
			</label>
		</div>

		<div class="head">
			<h2 class="heading" id="remote-access">Remote access</h2>
			<button class="btn-quiet" onclick={refreshRemoteAccess}>Check again</button>
		</div>
		<div class="frame">
			<div class="row">
				<span class="grow"><b>Tailscale</b><span class="note">Always the same address</span></span>
				<span class="tag tag-ok">Recommended</span>
			</div>
			<SetupStep n={1} label={tsInstalled ? 'Tailscale is installed' : 'Install Tailscale'} done={tsInstalled}>
				{#if !tsInstalled}<button class="btn" onclick={openTailscaleDownload}>Download</button>{/if}
			</SetupStep>
			<SetupStep n={2} label={tsAuthenticated ? 'Signed in' : $tailscaleStatus?.off ? 'Tailscale is off' : 'Sign in to Tailscale'} note={$tailscaleStatus?.step === 'browser' ? 'Finish in your browser' : tsAuthenticated || $tailscaleStatus?.off ? '' : 'Opens in your browser'} done={tsAuthenticated} locked={!tsInstalled} waits={$stepWaits && begun === 'tailscale'}>
				{#if !tsAuthenticated}<TailscaleUp main={$stepWaits && begun === 'tailscale'} />{/if}
			</SetupStep>
			<SetupStep n={3} label="Public link" note="Opens your Froggi. Share it only with people you trust." done={tsFunnelActive} locked={!tsAuthenticated}>
				<input type="checkbox" class="switch" aria-label="Public link" bind:checked={tsFunnelActive} onchange={toggleTailscaleFunnel} />
			</SetupStep>
			{#if $remoteAccess.tailscale}
				<div class="row wrap">
					<span class="grow"><b>Your address</b><SecretUrl class="note" value={$remoteAccess.tailscale} /></span>
					<button class="btn" onclick={copyTsUrl}>{tsCopied ? 'Copied' : 'Copy'}</button>
				</div>
			{/if}
		</div>

		<div class="frame mt-3">
			<div class="row">
				<span class="grow"><b>ngrok</b><span class="note">A new address each time</span></span>
			</div>
			<SetupStep n={1} label={ngrokInstalled ? 'ngrok is installed' : 'Install ngrok'} note={ngrokInstalled ? '' : INSTALL_CMDS[ngrokInstallMethod] ?? ''} done={ngrokInstalled}>
				{#if !ngrokInstalled}<button class="btn" onclick={installNgrok}>{INSTALL_LABELS[ngrokInstallMethod] ?? 'Download'}</button>{/if}
			</SetupStep>
			<SetupStep n={2} label={ngrokAuthenticated ? 'Authtoken added' : 'Add your authtoken'} done={ngrokAuthenticated} locked={!ngrokInstalled} waits={$stepWaits && begun === 'ngrok'}>
				{#if ngrokAuthenticated && !ngrokEditToken}
					<button class="btn" onclick={() => (ngrokEditToken = true)}>Change</button>
				{:else}
					<form class="token" onsubmit={prevent(applyAuthtoken)}>
						<input class="field" type="text" data-secret aria-label="Authtoken" placeholder="Paste your authtoken" bind:value={ngrokAuthtoken} />
						<button class="btn" type="button" onclick={openNgrokAuthUrl}>Get it from ngrok</button>
						{#if ngrokEditToken}
							<button class="btn" type="button" onclick={() => { ngrokEditToken = false; ngrokAuthtoken = ''; }}>Cancel</button>
						{/if}
						<button class="btn btn-main">Save</button>
					</form>
				{/if}
			</SetupStep>
			<SetupStep n={3} label="Public link" note="Opens your Froggi. Share it only with people you trust." done={ngrokRunning} locked={!ngrokAuthenticated}>
				<input type="checkbox" class="switch" aria-label="Public link" checked={ngrokRunning} onchange={toggleNgrok} />
			</SetupStep>
			{#if $remoteAccess.ngrok}
				<div class="row wrap">
					<span class="grow"><b>Your address</b><SecretUrl class="note" value={$remoteAccess.ngrok ?? ''} /></span>
					<button class="btn" onclick={copyNgrokUrl}>{ngrokCopied ? 'Copied' : 'Copy'}</button>
				</div>
			{/if}
		</div>

		<h2 class="heading" id="ai-assistant">AI assistant</h2>
		<PhoneAsks />
		<div class="frame">
			<div class="row">
				<span class="grow"><b>Chat in Froggi</b><span class="note">Claude, ChatGPT, OpenCode or LM Studio</span></span>
				<button class="btn" onclick={() => showChat(!$chatOpen)}>{$chatOpen ? 'Close' : 'Open'}</button>
			</div>
			{#each $chatDevices as { id, name, since: allowed, without = [] } (id)}
				{#if allowed}
					<details class="phone">
						<summary class="row"><span class="grow"><b>{name}</b><span class="note">{without.length ? `Without: ${without.map((ability) => PHONE_ABILITIES[ability]).join(', ')}` : `May use the chat since ${since(allowed)}`}</span></span><ChevronDown size={16} /></summary>
						{#each Object.entries(PHONE_ABILITIES) as [ability, words] (ability)}
							<label class="row">
								<span class="grow">{words}</span>
								<input type="checkbox" class="switch" checked={!without.includes(ability as PhoneAbility)} onchange={(e) => $electronEmitter.emit('ChatAccessSwitch', id, ability as PhoneAbility, e.currentTarget.checked)} />
							</label>
						{/each}
						<div class="row"><span class="grow">The chat on this phone</span><button class="btn" onclick={() => $electronEmitter.emit('ChatAccessTake', id)}>Take away</button></div>
					</details>
				{/if}
			{/each}
			<label class="row">
				<span class="grow"><b>Read &amp; explain</b><span class="note">Froggi, OBS, logs and what Froggi's window shows</span></span>
				<input type="checkbox" class="switch" checked={$froggiSettings?.mcpReadEnabled === true} onchange={toggleMcpRead} />
			</label>
			<label class="row">
				<span class="grow"><b>Allow edits</b><span class="note">Overlays, OBS sources and automation</span></span>
				<input type="checkbox" class="switch" checked={$froggiSettings?.mcpWriteEnabled === true} onchange={toggleMcpWrite} />
			</label>
			<div class="row">
				<span class="grow"><b>Instructions for your AI</b><span class="note">Not connected yet? Paste them into any AI and it helps you</span></span>
				<CopyAssistantInstructions cls="btn" />
			</div>
			{#if $froggiSettings?.mcpReadEnabled === true || $froggiSettings?.mcpWriteEnabled === true}
				<label class="row">
					<span class="grow"><b>Search the web without asking</b><span class="note">Off: the chat asks you first</span></span>
					<input type="checkbox" class="switch" checked={$froggiSettings?.webWithoutAsking === true} onchange={toggleWeb} />
				</label>
				<McpConnections />
				<!-- Access from another device: rarely needed, so collapsed. -->
				<details>
					<summary class="row"><span class="grow"><b>Advanced</b></span><ChevronDown size={16} /></summary>
					{#if tsInstalled && tsAuthenticated}
						<label class="row">
							<span class="grow"><b>AI apps on your other devices</b><span class="note">Over Tailscale (HTTPS)</span></span>
							<input type="checkbox" class="switch" checked={$froggiSettings?.mcpTailscaleEnabled === true} onchange={toggleMcpTailscale} />
						</label>
						{#if $froggiSettings?.mcpTailscaleEnabled === true}
							<div class="row">
								<span class="grow"><b>Address for that app</b></span>
								<button class="btn" onclick={() => $electronEmitter.emit('McpConnect', 'tailscale')}>Copy link</button>
							</div>
						{/if}
					{:else}
						<div class="row"><span class="grow"><b>AI apps on your other devices</b></span><span class="tag tag-warning">Needs Tailscale</span></div>
					{/if}
				</details>
			{/if}
		</div>

		<GameHistorySettings />
	{/if}

	<h2 class="heading">Feedback</h2>
	<FeedbackForm />

	{#if $isElectron}
		<h2 class="heading">Diagnostics</h2>
		<div class="frame">
			<div class="row">
				<span class="grow"><b>Logs</b></span>
				<button class="btn" onclick={copyLogs}>Copy logs</button>
				<button class="btn" onclick={saveLogs}>Save logs</button>
			</div>
		</div>
	{/if}
	</Locked>
</Page>

<style>
	.head { display: flex; align-items: baseline; justify-content: space-between; margin-top: 1.5rem; }
	.head .heading { margin-top: 0; }
	.first { margin-top: 0; }
	.token { display: flex; flex-wrap: wrap; gap: 0.5rem; }
	.token .field { flex: 1 1 11rem; }
	details,
	details + .row { border-top: 1px solid var(--line-color); }
	.phone > :not(summary) { min-height: 2.75rem; padding-block: 0.375rem; padding-left: 2rem; }
	summary:hover { background: var(--tint-color); }
</style>
