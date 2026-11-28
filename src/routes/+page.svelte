<script lang="ts">
	import PostList from '#lib/components/PostList.svelte';
	import { site } from '#lib/config.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
</svelte:head>

<section class="intro">
	<div class="wrap">
		<h1>Coding examples, new tech and all things in-between.</h1>
		<p>Notes from {site.author} on React, GraphQL, Java, Raspberry Pi projects and software design.</p>
	</div>
</section>

<div class="wrap">
	<h2 class="visually-hidden">All posts</h2>
	{#if data.posts.length}
		<PostList posts={data.posts} />
	{:else}
		<p>No posts yet. Run <code>npm run import:wp</code> to import the WordPress export.</p>
	{/if}
</div>

<style>
	.intro {
		padding: 3.5rem 0 3rem;
	}
	h1 {
		font-size: clamp(2.2rem, 1.4rem + 3.6vw, 3.9rem);
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 1.02;
		margin: 0 0 1.25rem;
		max-width: 16ch;
	}
	.intro p {
		margin: 0;
		color: var(--muted);
		max-width: 36rem;
	}
</style>
