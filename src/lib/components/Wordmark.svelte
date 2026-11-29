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
	const PALETTE = { D: 'var(--ink)', S: 'var(--tapir-saddle)', E: 'var(--paper)' };
</script>

<script lang="ts">
	import PixelSprite from './PixelSprite.svelte';
</script>

<a class="wordmark" href="/" aria-label="Home">
	<PixelSprite rows={SPRITE} palette={PALETTE} width="3.5rem" />
</a>

<style>
	.wordmark {
		display: inline-flex;
		line-height: 0;
	}
</style>
