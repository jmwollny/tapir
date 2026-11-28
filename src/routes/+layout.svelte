<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Wordmark from '#lib/components/Wordmark.svelte';
	import { site } from '#lib/config.ts';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const nav = [
		{ href: '/', label: 'Writing' },
		{ href: '/tags', label: 'Topics' },
		{ href: '/about', label: 'About' },
		{ href: '/search', label: 'Search' }
	];
	const current = (href: string) =>
		href === '/' ? page.url.pathname === '/' || page.url.pathname.startsWith('/blog') : page.url.pathname.startsWith(href);
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="alternate" type="application/rss+xml" title={site.title} href="/rss.xml" />
</svelte:head>

<a class="skip visually-hidden" href="#main">Skip to content</a>

<header class="site-header">
	<div class="wrap bar">
		<Wordmark />
		<nav aria-label="Main">
			{#each nav as item}
				<a href={item.href} aria-current={current(item.href) ? 'page' : undefined}>{item.label}</a>
			{/each}
		</nav>
	</div>
</header>

<main id="main">
	{@render children()}
</main>

<footer class="site-footer">
	<div class="wrap">
		<p>Written by {site.author}.</p>
		<p class="links"><a href="/rss.xml">RSS feed</a><a href={site.github}>GitHub</a></p>
	</div>
</footer>

<style>
	.skip:focus {
		position: fixed;
		top: 0.5rem;
		left: 0.5rem;
		width: auto;
		height: auto;
		clip: auto;
		padding: 0.5rem 1rem;
		background: var(--ink);
		color: var(--paper);
		z-index: 10;
	}
	.site-header {
		padding: 1.4rem 0;
	}
	.bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		flex-wrap: wrap;
	}
	nav {
		display: flex;
		gap: 1.25rem;
		font-family: var(--font-ui);
		font-size: 0.95rem;
	}
	nav a {
		color: var(--muted);
		text-decoration: none;
		padding: 0.2rem 0;
		border-bottom: 2px solid transparent;
	}
	nav a:hover {
		color: var(--ink);
	}
	nav a[aria-current='page'] {
		color: var(--ink);
		border-bottom-color: var(--ink);
	}
	main {
		min-height: 70vh;
	}
	.site-footer {
		margin-top: 6rem;
		padding: 2rem 0 3rem;
		border-top: 1px solid var(--rule);
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
	}
	.site-footer .wrap {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
	}
	.site-footer p {
		margin: 0;
	}
	.links {
		display: flex;
		gap: 1.25rem;
	}
	.site-footer a {
		color: inherit;
	}
</style>
