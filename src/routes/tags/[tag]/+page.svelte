<script lang="ts">
	import PostList from '#lib/components/PostList.svelte';
	import { site } from '#lib/config.ts';
	let { data } = $props();
</script>

<svelte:head><title>{data.tag.name} | {site.title}</title></svelte:head>

<div class="wrap">
	<p class="back"><a href="/tags">All topics</a></p>
	<h1>{data.tag.name}</h1>
	<PostList posts={data.posts} />
</div>

<style>
	.back {
		font-family: var(--font-ui);
		font-size: 0.9rem;
		margin: 2.5rem 0 0.5rem;
	}
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 0 0 2rem;
	}
</style>
