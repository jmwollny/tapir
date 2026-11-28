<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head><title>{page.status} | Jonathan's Tech Blog</title></svelte:head>

<div class="wrap">
	<h1>{page.status === 404 ? 'This page doesn’t exist' : 'Something went wrong'}</h1>
	<p>
		{#if page.status === 404}
			It may have moved when the blog left WordPress. Try <a href="/search">searching</a> or browse
			<a href="/">all posts</a>.
		{:else}
			{page.error?.message}
		{/if}
	</p>
</div>

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 3rem 0 1rem;
	}
</style>
