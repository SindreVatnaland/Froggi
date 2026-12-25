<script lang="ts" module>
	const reader = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
	/** Any CSS colour as #rrggbb and how solid it is (0 to 100). */
	const read = (css: string | undefined) => {
		if (!reader) return { hex: '#000000', solid: 100 };
		reader.fillStyle = 'rgba(0,0,0,0)';
		reader.fillStyle = css || 'transparent';
		const color = `${reader.fillStyle}`; // the browser's own words: #rrggbb, or rgba(r, g, b, a)
		if (color.startsWith('#')) return { hex: color, solid: 100 };
		const [r, g, b, a] = color.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
		return { hex: `#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`, solid: Math.round(a * 100) };
	};
</script>

<script lang="ts">
	import { clamp } from 'lodash';

	/** A colour: its swatch, its code, and with `opacity` how solid it is (written to `valueConcat` as #rrggbbaa). */
	interface Props {
		label?: string;
		opacity?: boolean;
		value?: string | undefined;
		valueConcat?: string | undefined;
		onchange?: (color: string) => void;
	}

	let {
		label = 'Color',
		opacity = false,
		value = $bindable(),
		valueConcat = $bindable(),
		onchange
	}: Props = $props();

	let { hex, solid } = $derived(read(opacity ? valueConcat : value));

	// Writes only when someone changes it, like NumberInput. A see-through colour that is picked becomes solid.
	const write = (color: string, percent = solid || 100) => {
		if (!opacity) value = color;
		else valueConcat = color + Math.round(clamp(percent, 0, 100) * 2.55).toString(16).padStart(2, '0');
		onchange?.(color);
	};
	const typed = (input: HTMLInputElement) => {
		const code = `#${input.value.trim().replace(/^#/, '').toLowerCase()}`;
		if (/^#[0-9a-f]{6}$/.test(code)) write(code);
		input.value = hex;
	};
</script>

<div class="prop" role="group" aria-label={label}>
	<span>{label}</span>
	<div class="color">
		<input type="color" value={hex} aria-label="Pick" oninput={(e) => write(e.currentTarget.value)} />
		<input class="field" type="text" value={hex} maxlength="7" spellcheck="false" aria-label="Code" onchange={(e) => typed(e.currentTarget)} />
		{#if opacity}
			<label class="inset" title="How solid it is">
				<input type="number" min="0" max="100" value={solid} oninput={(e) => !Number.isNaN(e.currentTarget.valueAsNumber) && write(hex, e.currentTarget.valueAsNumber)} /><span>%</span>
			</label>
		{/if}
	</div>
</div>

<style>
	.color { display: flex; gap: 0.25rem; min-width: 0; }
	[type='color'] { flex: none; width: 2rem; height: 2rem; padding: 0.1875rem; border: 1px solid var(--line-color); border-radius: 0.25rem; background: none; cursor: pointer; }
	[type='color']::-webkit-color-swatch-wrapper { padding: 0; }
	[type='color']::-webkit-color-swatch { border: 0; border-radius: 0.125rem; }
	.field { flex: 1 1 4.5rem; width: 0; padding: 0 0.375rem; }
	.inset { flex: 0 0 3rem; padding: 0 0.3125rem 0 0; }
</style>
