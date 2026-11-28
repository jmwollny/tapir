<script lang="ts">
	import { site } from '#lib/config.ts';
	import { page } from '$app/state';
	import { onMount } from 'svelte';

	let available = $state(true);
	let ui = $state<{ triggerSearch: (q: string) => void }>();

	onMount(async () => {
		const css = document.createElement('link');
		css.rel = 'stylesheet';
		css.href = '/pagefind/pagefind-ui.css';
		document.head.append(css);
		try {
			const path = '/pagefind/pagefind-ui.js';
			await import(/* @vite-ignore */ path);
			// @ts-expect-error PagefindUI is added to window by the script above
			ui = new window.PagefindUI({
				element: '#results',
				showSubResults: true,
				showImages: false,
				// Pagefind indexes build/blog/x.html; the site serves it as /blog/x.
				processResult: (r: { url: string; sub_results?: { url: string }[] }) => {
					const clean = (u: string) => u.replace(/\.html(?=$|#)/, '');
					r.url = clean(r.url);
					for (const sub of r.sub_results ?? []) sub.url = clean(sub.url);
					return r;
				}
			});
		} catch {
			available = false;
		}
	});

	// Run the search from the ?q= the sidebar search box submits.
	$effect(() => {
		const q = page.url.searchParams.get('q') ?? '';
		if (ui && q) ui.triggerSearch(q);
	});
</script>

<svelte:head>
	<title>Search | {site.title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<h1>Search results</h1>
{#if available}
	<div id="results"></div>
{:else}
	<p>Search is built when the site is built. Run <code>npm run build</code> then <code>npx wrangler dev</code> to try it locally.</p>
{/if}

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 0 0 1.5rem;
	}
	#results {
		--pagefind-ui-font: var(--font-ui);
		--pagefind-ui-primary: var(--link);
		--pagefind-ui-text: var(--ink);
		--pagefind-ui-background: var(--paper);
		--pagefind-ui-border: var(--rule);
		--pagefind-ui-tag: var(--saddle);
		--pagefind-ui-border-radius: 8px;
	}
	/* The sidebar box is the search input; hide Pagefind's own. */
	#results :global(.pagefind-ui__form > .pagefind-ui__search-input),
	#results :global(.pagefind-ui__search-clear),
	#results :global(.pagefind-ui__form::before) {
		display: none;
	}
</style>
