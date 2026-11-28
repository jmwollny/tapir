<script lang="ts">
	import LostTapir from '#lib/components/LostTapir.svelte';
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status === 404 ? 'Page not found' : 'Error'} | Jonathan's Tech Blog</title></svelte:head>

<div class="wrap error">
	{#if page.status === 404}
		<LostTapir />
		<h1>This page doesn’t exist</h1>
		<p>
			Even the tapir can’t find it. It may have moved when the blog left WordPress. Try the search box,
			browse the <a href="/tags">topics</a>, or go back to the <a href="/">latest posts</a>.
		</p>
	{:else}
		<h1>Something went wrong</h1>
		<p>{page.error?.message}</p>
	{/if}
</div>

<style>
	.error :global(.lost-tapir) {
		margin: 0.5rem 0 2.5rem;
	}
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 0 0 1rem;
	}
	p {
		max-width: 34rem;
	}
</style>
