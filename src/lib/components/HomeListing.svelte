<script lang="ts">
	import type { Post } from '#lib/content.ts';
	import PostFull from './PostFull.svelte';

	let { posts, page, totalPages }: { posts: Post[]; page: number; totalPages: number } = $props();
	const href = (n: number) => (n === 1 ? '/' : `/page/${n}`);
</script>

<h1 class="visually-hidden">{page === 1 ? 'Latest posts' : `Posts, page ${page}`}</h1>

{#each posts as post (post.slug)}
	<article class="entry">
		<PostFull {post} />
		<p class="more"><a href="/blog/{post.slug}#comments">Comments and sharing</a></p>
	</article>
{/each}

{#if totalPages > 1}
	<nav class="pager" aria-label="More posts">
		{#if page < totalPages}
			<a class="older" href={href(page + 1)}>Older posts</a>
		{/if}
		<span class="count">Page {page} of {totalPages}</span>
		{#if page > 1}
			<a class="newer" href={href(page - 1)}>Newer posts</a>
		{/if}
	</nav>
{/if}

<style>
	.entry + .entry {
		margin-top: 5rem;
	}
	.more {
		margin: 2rem 0 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.pager {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		margin-top: 5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--rule);
		font-family: var(--font-ui);
		font-weight: 600;
	}
	.older {
		grid-column: 1;
	}
	.count {
		grid-column: 2;
		font-weight: 400;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.newer {
		grid-column: 3;
		justify-self: end;
	}
</style>
