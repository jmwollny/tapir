<script lang="ts">
	import { site } from '#lib/config.ts';
	let { data } = $props();
</script>

<svelte:head><title>{data.page.title} | {site.title}</title></svelte:head>

<article class="wrap" data-pagefind-body>
	<h1>{data.page.title}</h1>
	<div class="prose">{@html data.page.html}</div>
</article>

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 2.5rem 0 2rem;
	}
</style>
