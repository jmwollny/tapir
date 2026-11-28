<script lang="ts">
	import type { PostMeta } from '#lib/content.ts';
	import { formatDate } from '#lib/format.ts';

	let { posts }: { posts: PostMeta[] } = $props();
</script>

<ol class="index">
	{#each posts as post (post.slug)}
		<li>
			<time datetime={post.date}>{formatDate(post.date)}</time>
			<div>
				<h2><a href="/blog/{post.slug}">{post.title}</a></h2>
				<p>{post.excerpt}</p>
			</div>
		</li>
	{/each}
</ol>

<style>
	.index {
		list-style: none;
		padding: 0;
		margin: 0;
	}
	li {
		display: grid;
		grid-template-columns: 7.5rem 1fr;
		gap: 0 1.5rem;
		padding: 1.6rem 0;
		border-top: 1px solid var(--rule);
	}
	time {
		font-family: var(--font-ui);
		font-size: 0.85rem;
		color: var(--muted);
		padding-top: 0.4rem;
		font-variant-numeric: tabular-nums;
	}
	h2 {
		font-size: clamp(1.25rem, 1.1rem + 0.6vw, 1.6rem);
		line-height: 1.2;
		margin: 0 0 0.4rem;
	}
	h2 a {
		color: var(--ink);
		text-decoration: none;
		background-image: linear-gradient(var(--saddle-strong), var(--saddle-strong));
		background-size: 0 0.4em;
		background-position: 0 88%;
		background-repeat: no-repeat;
		transition: background-size 0.25s ease;
	}
	h2 a:hover {
		background-size: 100% 0.4em;
	}
	p {
		margin: 0;
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.55;
	}
	@media (max-width: 40rem) {
		li {
			grid-template-columns: 1fr;
		}
		time {
			padding: 0 0 0.3rem;
		}
	}
</style>
