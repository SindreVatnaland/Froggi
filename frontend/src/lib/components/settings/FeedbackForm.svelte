<script module lang="ts">
	import { writable } from 'svelte/store';
	import { attachments } from '$lib/utils/chatFiles';
	import { answerName, rememberName } from '$lib/utils/answerName';

	/** What is being written, until Froggi closes: whoever opens another page to take the picture finds it again. */
	const draft = writable({ type: 'feature' as 'feature' | 'bug', message: '', discord: null as string | null, includeLogs: true, sending: false });
	const change = (some: Partial<Parameters<typeof draft.set>[0]>) => draft.update((now) => ({ ...now, ...some }));
	const attached = attachments();
</script>

<script lang="ts">
	import { prevent } from '$lib/utils/prevent';
	import Attachments from '$lib/components/chat/Attachments.svelte';
	import { MOST_ATTACHED, wayOut } from '$lib/utils/reportFiles';
	import { discordName, electronEmitter, isConnected, localEmitter } from '$lib/utils/store.svelte';

	const TYPES = [
		{ value: 'feature', label: 'Feature request' },
		{ value: 'bug', label: 'Bug report' },
	] as const;
	let picker: HTMLInputElement = $state()!;
	let adder: HTMLButtonElement = $state()!;

	/** Filled in by itself. What is typed wins, and an emptied field stays empty for this report. */
	let name = $derived($draft.discord ?? answerName($discordName));

	const send = () => {
		const { type, message, includeLogs, sending } = $draft, discord = name.trim();
		const { files, reading } = $attached;
		if (!message.trim() || reading || sending) return;
		const id = Math.random(), answers = $localEmitter;
		const over = (left: Partial<typeof $draft>, problem = '') => {
			clearTimeout(late);
			unwatch();
			answers.off('FeedbackSent', answered);
			change({ ...left, sending: false });
			attached.say(problem);
		};
		// Only what went out is taken away: without a network your words stay. Every device hears of every report.
		const answered = (sent: boolean, whose: number) => {
			if (whose !== id) return;
			over(sent ? { message: '', discord: null } : {});
			if (sent) rememberName(discord, $discordName);
			if (sent) attached.takeAway(...files);
		};
		// Four pictures take a while over a slow line.
		const late = setTimeout(() => over({}, 'No answer from Froggi, so it may not have gone out.'), 120_000 + wayOut(files.reduce((sum, { data }) => sum + data.length, 0)));
		answers.on('FeedbackSent', answered);
		change({ sending: true });
		attached.say('');
		// A phone without a connection sends it when it has one again. When it breaks after that, no answer comes.
		let out = false;
		const unwatch = isConnected.subscribe((connected) => {
			if (connected === false) return out ? over({}, 'The connection broke, so it may not have gone out.') : undefined;
			if (out) return;
			out = true;
			// Logs only make sense for bug reports; never attach them to feature requests.
			$electronEmitter.emit('SubmitFeedback', { id, type, message: message.trim(), discord, includeLogs: type === 'bug' && includeLogs, files: files.map(({ name, data }) => ({ name, data })) });
		});
	};
</script>

<form class="feedback" onsubmit={prevent(send)}>
	<div class="choices">
		{#each TYPES as { value, label }}
			<button type="button" class="choice" aria-pressed={$draft.type === value} onclick={() => change({ type: value })}>{label}</button>
		{/each}
	</div>
	<textarea
		class="field"
		rows="4"
		maxlength="3500"
		aria-label="Your message"
		placeholder={$draft.type === 'bug' ? 'What went wrong, and how do we see it ourselves?' : 'What would you like Froggi to do?'}
		readonly={$draft.sending}
		bind:value={$draft.message}
		onpaste={attached.paste}
	></textarea>
	<Attachments {attached} {adder} locked={$draft.sending} note="Names and codes in them are sent too." />
	<label class="answer">
		<span class="note">Your Discord name, if you'd like an answer</span>
		<input class="field" maxlength="64" placeholder="nova" autocomplete="off" autocapitalize="none" spellcheck="false" readonly={$draft.sending} value={name} oninput={(e) => change({ discord: e.currentTarget.value })} />
	</label>
	{#if $draft.type === 'bug'}
		<label class="logs">
			<input type="checkbox" class="switch" bind:checked={$draft.includeLogs} />
			<span>Add recent logs. Names, codes and passwords are taken out</span>
		</label>
	{/if}
	<div class="actions">
		<button class="btn btn-main" disabled={!$draft.message.trim() || $attached.reading > 0 || $draft.sending}>{$draft.sending ? 'Sending…' : 'Send'}</button>
		<input type="file" hidden multiple bind:this={picker} onchange={attached.pick} />
		<button class="btn" type="button" bind:this={adder} disabled={$attached.files.length + $attached.reading >= MOST_ATTACHED || $draft.sending} onclick={() => picker.click()}>Add files</button>
	</div>
</form>

<style>
	.feedback { display: flex; flex-direction: column; align-items: flex-start; gap: 0.75rem; }
	.feedback textarea { width: 100%; }
	.answer { display: flex; flex-direction: column; gap: 0.25rem; width: min(100%, 20rem); }
	.logs { display: flex; align-items: center; gap: 0.625rem; }
	.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; }
</style>
