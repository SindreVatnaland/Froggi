<script lang="ts">
	let fileinput: any = $state();
	const onFileSelected = async (e: any) => {
		let reader = new FileReader();
		reader.readAsDataURL(e.target.files[0]);
		reader.onload = (e) => {
			base64 = `${e.target!.result}`;
		};
	};
	interface Props {
		label?: string | undefined;
		base64: string | undefined;
		acceptedExtensions?: string | undefined;
		compact?: boolean;
		buttonLabel?: string;
	}

	let {
		label = undefined,
		base64 = $bindable(),
		acceptedExtensions = undefined,
		compact = false,
		buttonLabel = 'Upload'
	}: Props = $props();
</script>

<div class="flex flex-col relative">
	{#if label}
		<p class="text-secondary-color {compact ? 'text-[10px] opacity-50' : 'text-sm font-medium'} absolute top-[-1.2rem]">{label}</p>
	{/if}
	<div class="flex flex-col items-center">
		<button
			class={`btn border-secondary-color whitespace-nowrap w-full border rounded-sm ${compact ? 'text-xs h-7 px-3' : 'text-md h-10 px-4 xl:text-xl'}`}
			onclick={() => {
				fileinput.click();
			}}
		>
			{buttonLabel}
		</button>
		<input
			style="display:none"
			type="file"
			accept={acceptedExtensions}
			onchange={(e) => onFileSelected(e)}
			bind:this={fileinput}
		/>
	</div>
</div>
