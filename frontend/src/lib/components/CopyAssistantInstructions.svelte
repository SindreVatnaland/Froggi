<script lang="ts">
	import { copyText } from '$lib/utils/copyText';
	import { ASSISTANT_INSTRUCTIONS } from '$lib/content/assistantInstructions';

	// Copy the Froggi instructions for the user's own AI app (project / custom instructions).
	interface Props {
		cls?: string;
	}

	let { cls = 'btn text-xs h-8 px-4 border-secondary rounded' }: Props = $props();
	let copied = $state(false);
	const copy = async () => {
		await copyText(ASSISTANT_INSTRUCTIONS);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	};
</script>

<button class={cls} onclick={copy}>{copied ? 'Copied!' : 'Copy AI instructions'}</button>
