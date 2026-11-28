<script lang="ts">
	import { site } from '#lib/config.ts';
	import { onMount } from 'svelte';

	let available = $state(true);

	onMount(async () => {
		const css = document.createElement('link');
		css.rel = 'stylesheet';
		css.href = '/pagefind/pagefind-ui.css';
		document.head.append(css);
		try {
			const path = '/pagefind/pagefind-ui.js';
			await import(/* @vite-ignore */ path);
			// @ts-expect-error PagefindUI is added to window by the script above
			new window.PagefindUI({ element: '#search', showSubResults: true, showImages: false, autofocus: true });
		} catch {
			available = false;
		}
	});
</script>

<svelte:head>
	<title>Search | {site.title}</title>
</svelte:head>

<div class="wrap">
	<h1>Search</h1>
	{#if available}
		<div id="search"></div>
	{:else}
		<p>Search is built when the site is built. Run <code>npm run build && npm run preview</code> to try it locally.</p>
	{/if}
</div>

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 2.5rem 0 2rem;
	}
	#search {
		--pagefind-ui-font: var(--font-ui);
		--pagefind-ui-primary: var(--link);
		--pagefind-ui-text: var(--ink);
		--pagefind-ui-background: var(--paper);
		--pagefind-ui-border: var(--rule);
		--pagefind-ui-tag: var(--saddle);
		--pagefind-ui-border-radius: 8px;
	}
</style>
