<script lang="ts" module>
	// 20×12 pixel tapir, facing left. D = dark coat, S = pale saddle, E = eye.
	const SPRITE = [
		'...........SSSS.....',
		'...DD....SSSSSSSDD..',
		'..DDDD.DDSSSSSSSDDD.',
		'.DDDDDDDDSSSSSSSDDDD',
		'DDEDDDDDDSSSSSSSDDDD',
		'DDDDDDDDDSSSSSSSDDDD',
		'D.DDDDDDDSSSSSSSDDDD',
		'D..DDDDDDSSSSSSSDDD.',
		'....DD..DD...DD..DD.',
		'....DD..DD...DD..DD.',
		'....DD..DD...DD..DD.',
		'....DD..DD...DD..DD.'
	];
	const fill: Record<string, string> = { D: 'var(--ink)', S: 'var(--tapir-saddle)', E: 'var(--paper)' };
	const pixels = SPRITE.flatMap((row, y) =>
		[...row].flatMap((c, x) => (c in fill ? [{ x, y, color: fill[c] }] : []))
	);
</script>

<a class="wordmark" href="/" aria-label="Home">
	<svg viewBox="0 0 20 12" shape-rendering="crispEdges" aria-hidden="true">
		{#each pixels as p}
			<rect x={p.x} y={p.y} width="1.02" height="1.02" fill={p.color} />
		{/each}
	</svg>
</a>

<style>
	.wordmark {
		display: inline-flex;
		line-height: 0;
	}
	svg {
		width: 3.5rem;
		height: auto;
		image-rendering: pixelated;
	}
</style>
