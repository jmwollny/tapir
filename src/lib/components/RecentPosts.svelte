<script lang="ts">
	import PostMeta from './PostMeta.svelte';

	let { posts }: { posts: { slug: string; title: string; date: string; readingMinutes: number }[] } = $props();
</script>

<section aria-labelledby="recent-heading">
	<h2 id="recent-heading">Recent posts</h2>
	<ul>
		{#each posts as post (post.slug)}
			<li>
				<a href="/blog/{post.slug}">{post.title}</a>
				<PostMeta date={post.date} readingMinutes={post.readingMinutes} compact />
			</li>
		{/each}
	</ul>
</section>

<style>
	h2 {
		font-size: 1.05rem;
		margin: 0 0 0.75rem;
	}
	ul {
		list-style: none;
		margin: 0;
		padding: 0;
		font-family: var(--font-ui);
	}
	li {
		padding: 0.7rem 0;
		border-top: 1px solid var(--rule);
	}
	a {
		display: block;
		color: var(--ink);
		text-decoration: none;
		font-weight: 600;
		font-size: 0.95rem;
		line-height: 1.3;
	}
	a:hover {
		color: var(--link);
	}
</style>
