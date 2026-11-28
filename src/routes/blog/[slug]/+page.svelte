<script lang="ts">
	import Comments from '#lib/components/Comments.svelte';
	import PostFull from '#lib/components/PostFull.svelte';
	import { site } from '#lib/config.ts';

	let { data } = $props();
	const post = $derived(data.post);
	const url = $derived(`${site.url}/blog/${post.slug}`);
	const shareX = $derived(`https://x.com/intent/post?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`);
	const shareLinkedIn = $derived(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
</script>

<svelte:head>
	<title>{post.title} | {site.title}</title>
	<meta name="description" content={post.excerpt} />
	<link rel="canonical" href={url} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={post.title} />
	<meta property="og:description" content={post.excerpt} />
	<meta property="og:url" content={url} />
	<meta name="twitter:card" content="summary" />
</svelte:head>

<article data-pagefind-body>
	<PostFull {post} linkTitle={false} level="h1" />
</article>

<p class="share">
	Share this post:
	<a href={shareX} rel="noopener" target="_blank">X</a>
	<a href={shareLinkedIn} rel="noopener" target="_blank">LinkedIn</a>
</p>

<nav class="pager" aria-label="More posts">
	{#if data.older}
		<a class="older" href="/blog/{data.older.slug}"><span>Older</span>{data.older.title}</a>
	{/if}
	{#if data.newer}
		<a class="newer" href="/blog/{data.newer.slug}"><span>Newer</span>{data.newer.title}</a>
	{/if}
</nav>

<div id="comments">
	{#key post.slug}
		<Comments />
	{/key}
</div>

<style>
	/* The post title is the page's main heading here. */
	article :global(.title) {
		font-size: clamp(2rem, 1.4rem + 2.4vw, 3rem);
	}
	.share {
		display: flex;
		gap: 1rem;
		margin-top: 3.5rem;
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
	}
	.pager {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-top: 2rem;
		padding-top: 2rem;
		border-top: 1px solid var(--rule);
	}
	.pager a {
		font-family: var(--font-ui);
		font-weight: 650;
		color: var(--ink);
		text-decoration: none;
		line-height: 1.3;
	}
	.pager a:hover {
		color: var(--link);
	}
	.pager span {
		display: block;
		font-weight: 400;
		font-size: 0.85rem;
		color: var(--muted);
		margin-bottom: 0.25rem;
	}
	.newer {
		grid-column: 2;
		text-align: right;
	}
	@media (max-width: 40rem) {
		.pager {
			grid-template-columns: 1fr;
		}
		.newer {
			grid-column: 1;
			text-align: left;
		}
	}
</style>
