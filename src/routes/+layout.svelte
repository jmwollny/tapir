<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import Wordmark from '#lib/components/Wordmark.svelte';
	import SearchBox from '#lib/components/SearchBox.svelte';
	import RecentPosts from '#lib/components/RecentPosts.svelte';
	import BackToTop from '#lib/components/BackToTop.svelte';
	import { site } from '#lib/config.ts';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const nav = [
		{ href: '/', label: 'Home' },
		{ href: '/tags', label: 'Topics' },
		{ href: '/about', label: 'About' }
	];
	const current = (href: string) => {
		const path = page.url.pathname;
		if (href === '/') return path === '/' || path.startsWith('/page/') || path.startsWith('/blog');
		return path.startsWith(href);
	};
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="alternate" type="application/rss+xml" title={site.title} href="/rss.xml" />
</svelte:head>

<a class="skip visually-hidden" href="#main">Skip to content</a>

<div class="shell" id="top">
	<header class="site-header">
		<div class="brand">
			<Wordmark />
			<div>
				<p class="site-title"><a href="/">{site.title}</a></p>
				<p class="tagline">{site.description}</p>
			</div>
		</div>
		<nav aria-label="Main">
			{#each nav as item}
				<a href={item.href} aria-current={current(item.href) ? 'page' : undefined}>{item.label}</a>
			{/each}
		</nav>
	</header>

	<a class="banner" href="/" tabindex="-1" aria-hidden="true">
		<img
			src="/wp-content/uploads/2020/04/cropped-tech-1-scaled-5.jpg"
			srcset="/wp-content/uploads/2020/04/cropped-tech-1-scaled-5-768x179.jpg 768w, /wp-content/uploads/2020/04/cropped-tech-1-scaled-5.jpg 1200w"
			sizes="(max-width: 72rem) 100vw, 68rem"
			alt=""
			width="1200"
			height="279"
		/>
	</a>

	<div class="columns">
		<div class="search-slot">
			<SearchBox
				value={!import.meta.env.SSR && page.url.pathname === '/search' ? (page.url.searchParams.get('q') ?? '') : ''}
			/>
		</div>
		<main id="main">
			{@render children()}
		</main>
		<aside class="recent-slot" aria-label="Recent posts">
			<!-- The 404 fallback page has no layout data, so there may be nothing to list. -->
			{#if data.recent?.length}<RecentPosts posts={data.recent} />{/if}
		</aside>
	</div>

	<footer class="site-footer">
		<p>Written by {site.author}.</p>
		<p class="links"><a href="/rss.xml">RSS feed</a><a href={site.github}>GitHub</a></p>
	</footer>
</div>

<BackToTop />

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
	.shell {
		width: min(100% - 2.5rem, 68rem);
		margin-inline: auto;
	}

	/* header */
	.site-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 1rem 2rem;
		padding: 1.5rem 0 1.25rem;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 1rem;
	}
	.site-title {
		margin: 0;
		font-family: var(--font-ui);
		font-weight: 800;
		font-size: 1.45rem;
		letter-spacing: -0.035em;
		line-height: 1.1;
	}
	.site-title a {
		color: var(--ink);
		text-decoration: none;
	}
	.tagline {
		margin: 0.15rem 0 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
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

	/* banner */
	.banner {
		display: block;
		border-radius: 10px;
		overflow: hidden;
		background: var(--saddle);
	}
	.banner img {
		display: block;
		width: 100%;
		height: clamp(5.5rem, 16vw, 13rem);
		object-fit: cover;
	}

	/* main + sidebar */
	.columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 17rem;
		grid-template-areas:
			'main search'
			'main recent';
		grid-template-rows: auto 1fr;
		gap: 0 4rem;
		margin-top: 3rem;
	}
	main {
		grid-area: main;
		min-width: 0;
		min-height: 60vh;
	}
	.search-slot {
		grid-area: search;
		margin-bottom: 2.5rem;
	}
	.recent-slot {
		grid-area: recent;
	}
	@media (min-width: 60rem) {
		.search-slot {
			position: sticky;
			top: 1rem;
			z-index: 1;
		}
	}
	@media (max-width: 60rem) {
		.columns {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'search' 'main' 'recent';
			grid-template-rows: auto;
			margin-top: 1.5rem;
		}
		.search-slot {
			margin-bottom: 2rem;
		}
		.recent-slot {
			margin-top: 4rem;
		}
	}

	/* footer */
	.site-footer {
		display: flex;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		margin-top: 6rem;
		padding: 2rem 0 3rem;
		border-top: 1px solid var(--rule);
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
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
