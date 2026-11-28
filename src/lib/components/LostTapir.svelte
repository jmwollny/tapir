<script lang="ts" module>
	// A lost tapir for the 404 page: 40×23 pixels, facing left, under a question mark.
	// D = dark coat, S = pale saddle, E = eye, Q = question mark, - = ground.
	const SPRITE = [
		'....QQQ.................................',
		'...Q...Q................................',
		'.......Q................................',
		'......Q..............SSSSSSS............',
		'.....Q.............SSSSSSSSSSSDD........',
		'..................SSSSSSSSSSSSDDDD......',
		'.....Q..DD......DDSSSSSSSSSSSSDDDDDD....',
		'.......DDDD...DDDDSSSSSSSSSSSSDDDDDDD...',
		'......DDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDD.',
		'....DDDDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDDD',
		'...DDDEDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDD.',
		'..DDDDDDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDD.',
		'.DDDDDDDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDD.',
		'DDDD.DDDDDDDDDDDDDSSSSSSSSSSSSDDDDDDDDD.',
		'DD.....DDDDDDDDDDDSSSSSSSSSSSSDDDDDDDD..',
		'DD.......DDDDDDDDDDSSSSSSSSSSDDDDDDDD...',
		'.D.........DDDD..DDD.........DDDD.DDD...',
		'...........DDD...DDD.........DDD..DDD...',
		'...........DDD...DDD.........DDD..DDD...',
		'...........DDD...DDD.........DDD..DDD...',
		'...........DDD...DDD.........DDD..DDD...',
		'..........DDDD..DDDD........DDDD.DDDD...',
		'......----------------------------------'
	];
	const CLASS: Record<string, string> = { D: 'd', S: 's', E: 'e', Q: 'q', '-': 'g' };
	const pixels = SPRITE.flatMap((row, y) =>
		[...row].flatMap((c, x) => (c in CLASS ? [{ x, y, cls: CLASS[c] }] : []))
	);
</script>

<svg class="lost-tapir" viewBox="0 0 40 23" shape-rendering="crispEdges" role="img" aria-label="A pixel-art tapir looking puzzled under a question mark">
	{#each pixels as p}
		<rect x={p.x} y={p.y} width="1.02" height="1.02" class={p.cls} />
	{/each}
</svg>

<style>
	.lost-tapir {
		display: block;
		width: min(100%, 30rem);
		height: auto;
		image-rendering: pixelated;
	}
	.d {
		fill: var(--ink);
	}
	.s {
		fill: var(--tapir-saddle);
	}
	.q {
		fill: var(--link);
	}
	.g {
		fill: var(--rule);
	}
	/* The eye blinks now and then: the page's one bit of motion. */
	.e {
		fill: var(--paper);
		animation: blink 5s steps(1, end) infinite;
	}
	@keyframes blink {
		0%,
		93%,
		97% {
			fill: var(--paper);
		}
		94%,
		96% {
			fill: var(--ink);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.e {
			animation: none;
		}
	}
</style>
