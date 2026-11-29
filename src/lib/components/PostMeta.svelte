<script lang="ts">
	import { formatDate } from '#lib/format.ts';

	let {
		date,
		readingMinutes,
		compact = false
	}: {
		date: string;
		readingMinutes: number;
		/** Smaller and tighter, for lists such as the sidebar. */
		compact?: boolean;
	} = $props();
</script>

<p class="post-meta" class:compact>
	<time datetime={date}>{formatDate(date)}</time>
	<span>{readingMinutes} min read</span>
</p>

<style>
	.post-meta {
		display: flex;
		gap: 1.25rem;
		margin: 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
	}
	.compact {
		gap: 0.9rem;
		margin-top: 0.2rem;
		font-size: 0.8rem;
	}
</style>
