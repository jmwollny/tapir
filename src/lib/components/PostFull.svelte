<script lang="ts">
	import type { Post } from '#lib/content.ts';
	import { tagSlug } from '#lib/content.ts';
	import { formatDate } from '#lib/format.ts';

	let {
		post,
		linkTitle = true,
		level = 'h2'
	}: { post: Post; linkTitle?: boolean; level?: 'h1' | 'h2' } = $props();
</script>

<header class="post-head">
	<svelte:element this={level} class="title">
		{#if linkTitle}<a href="/blog/{post.slug}">{post.title}</a>{:else}{post.title}{/if}
	</svelte:element>
	<p class="meta">
		<time datetime={post.date}>{formatDate(post.date)}</time>
		<span>{post.readingMinutes} min read</span>
	</p>
	{#if post.tags.length}
		<ul class="tags" aria-label="Topics">
			{#each post.tags as tag}
				<li><a href="/tags/{tagSlug(tag)}">{tag}</a></li>
			{/each}
		</ul>
	{/if}
</header>

<div class="prose">
	{@html post.html}
</div>

<style>
	.post-head {
		padding-bottom: 1.5rem;
		margin-bottom: 2rem;
		border-bottom: 4px solid var(--saddle);
	}
	.title {
		font-size: clamp(1.8rem, 1.3rem + 2vw, 2.6rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.08;
		margin: 0 0 0.9rem;
	}
	.title a {
		color: var(--ink);
		text-decoration: none;
	}
	.title a:hover {
		color: var(--link);
	}
	.meta {
		display: flex;
		gap: 1.25rem;
		margin: 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		list-style: none;
		padding: 0;
		margin: 0.9rem 0 0;
	}
	.tags a {
		display: inline-block;
		font-family: var(--font-ui);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
		padding: 0.2rem 0.65rem;
		border-radius: 999px;
		background: var(--saddle);
	}
	.tags a:hover {
		background: var(--ink);
		color: var(--paper);
	}
</style>
