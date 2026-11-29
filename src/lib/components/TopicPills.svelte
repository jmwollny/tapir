<script lang="ts">
	import { postCount } from '#lib/format.ts';

	let {
		topics,
		large = false,
		label = 'Topics'
	}: {
		/** With `count`, the number of posts is shown after each pill. */
		topics: { name: string; slug: string; count?: number }[];
		/** Bigger pills, for a page that lists every topic. */
		large?: boolean;
		label?: string;
	} = $props();
</script>

<ul class="pills" class:large aria-label={label}>
	{#each topics as topic (topic.slug)}
		<li>
			<a href="/tags/{topic.slug}">{topic.name}</a>
			{#if topic.count !== undefined}<span>{postCount(topic.count)}</span>{/if}
		</li>
	{/each}
</ul>

<style>
	.pills {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		list-style: none;
		padding: 0;
		margin: 0;
		font-family: var(--font-ui);
	}
	a {
		display: inline-block;
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
		padding: 0.2rem 0.65rem;
		border-radius: 999px;
		background: var(--saddle);
	}
	a:hover {
		background: var(--ink);
		color: var(--paper);
	}
	span {
		font-size: 0.85rem;
		color: var(--muted);
		margin-left: 0.4rem;
	}
	.large {
		gap: 0.75rem;
	}
	.large a {
		font-size: 1.1rem;
		font-weight: 650;
		padding: 0.45rem 0.9rem;
	}
</style>
