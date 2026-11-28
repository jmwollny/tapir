<script lang="ts">
	import Comments from '#lib/components/Comments.svelte';
	import { site } from '#lib/config.ts';
	import { tagSlug } from '#lib/content.ts';
	import { formatDate } from '#lib/format.ts';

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
	<header class="saddle">
		<div class="wrap">
			<h1>{post.title}</h1>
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
		</div>
	</header>

	<div class="wrap prose">
		{@html post.html}
	</div>
</article>

<div class="wrap">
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

	{#key post.slug}
		<Comments />
	{/key}
</div>

<style>
	.saddle {
		background: var(--saddle);
		padding: 3.5rem 0 2.5rem;
		margin-bottom: 3rem;
	}
	h1 {
		font-size: clamp(2rem, 1.3rem + 3vw, 3.3rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.05;
		margin: 0 0 1.25rem;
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
		margin: 1rem 0 0;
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
		background: var(--paper);
	}
	.tags a:hover {
		background: var(--ink);
		color: var(--paper);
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
