<script lang="ts">
	import type { Post } from '#lib/content.ts';
	import { tagSlug } from '#lib/content.ts';
	import { copyCode } from '#lib/copy-code.ts';
	import PostJumps, { type Jump } from './PostJumps.svelte';
	import PostMeta from './PostMeta.svelte';
	import TopicPills from './TopicPills.svelte';

	let {
		post,
		linkTitle = true,
		level = 'h2',
		jumps
	}: {
		post: Post;
		linkTitle?: boolean;
		level?: 'h1' | 'h2';
		/** Optional up/down links shown beside the title (used on the home page listing). */
		jumps?: { up?: Jump; down?: Jump };
	} = $props();

	const topics = $derived(post.tags.map((name) => ({ name, slug: tagSlug(name) })));
</script>

<header class="post-head">
	<div class="title-row">
		<svelte:element this={level} class="title">
			{#if linkTitle}<a href="/blog/{post.slug}">{post.title}</a>{:else}{post.title}{/if}
		</svelte:element>
		{#if jumps}
			<PostJumps {...jumps} />
		{/if}
	</div>
	<PostMeta date={post.date} readingMinutes={post.readingMinutes} />
	{#if topics.length}
		<div class="topics"><TopicPills {topics} /></div>
	{/if}
</header>

<div class="prose" {@attach copyCode}>
	{@html post.html}
</div>

<style>
	.post-head {
		padding-bottom: 1.5rem;
		margin-bottom: 2rem;
		border-bottom: 4px solid var(--saddle);
	}
	.title-row {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
	}
	.title {
		flex: 1;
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
	.topics {
		margin-top: 0.9rem;
	}
</style>
