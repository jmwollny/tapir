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
	const PALETTE = {
		D: 'var(--ink)',
		S: 'var(--tapir-saddle)',
		E: 'var(--paper)',
		Q: 'var(--link)',
		'-': 'var(--rule)'
	};
</script>

<script lang="ts">
	import PixelSprite from './PixelSprite.svelte';
</script>

<PixelSprite
	class="lost-tapir"
	rows={SPRITE}
	palette={PALETTE}
	width="min(100%, 30rem)"
	label="A pixel-art tapir looking puzzled under a question mark"
/>

<style>
	/* The eye blinks now and then: the page's one bit of motion. */
	:global(.lost-tapir [data-px='E']) {
		animation: lost-tapir-blink 5s steps(1, end) infinite;
	}
	@keyframes -global-lost-tapir-blink {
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
		:global(.lost-tapir [data-px='E']) {
			animation: none;
		}
	}
</style>
