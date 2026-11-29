<script lang="ts">
	/**
	 * Pixel art from a text grid: one string per row, one character per pixel.
	 * `palette` maps a character to a fill (use colour tokens); other characters are transparent.
	 * Each pixel carries `data-px="<char>"` so a parent can style or animate one colour.
	 */
	let {
		rows,
		palette,
		label,
		width,
		class: className
	}: {
		rows: string[];
		palette: Record<string, string>;
		/** Accessible name. Without one the sprite is decorative and hidden from assistive tech. */
		label?: string;
		/** CSS width, e.g. "3.5rem". The height follows the grid's aspect ratio. */
		width?: string;
		class?: string;
	} = $props();

	const cols = $derived(Math.max(...rows.map((r) => r.length)));
	const pixels = $derived(
		rows.flatMap((row, y) => [...row].flatMap((c, x) => (c in palette ? [{ x, y, c, fill: palette[c] }] : [])))
	);
</script>

<svg
	class={['pixel-sprite', className]}
	viewBox="0 0 {cols} {rows.length}"
	shape-rendering="crispEdges"
	style:width
	role={label ? 'img' : undefined}
	aria-label={label}
	aria-hidden={label ? undefined : true}
>
	{#each pixels as p}
		<!-- 1.02 overlaps neighbours slightly so no hairline gaps show between pixels. -->
		<rect x={p.x} y={p.y} width="1.02" height="1.02" fill={p.fill} data-px={p.c} />
	{/each}
</svg>

<style>
	.pixel-sprite {
		display: block;
		height: auto;
		image-rendering: pixelated;
	}
</style>
