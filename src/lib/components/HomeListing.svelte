<script lang="ts">
	import type { Post } from '#lib/content.ts';
	import PostFull from './PostFull.svelte';

	let { posts, page, totalPages }: { posts: Post[]; page: number; totalPages: number } = $props();
	const href = (n: number) => (n === 1 ? '/' : `/page/${n}`);

	/**
	 * J / K move to the next / previous post, like many blogs and feed readers.
	 * K inside a post first returns to that post's title. Ignored while typing or with modifiers.
	 */
	function onKeydown(event: KeyboardEvent) {
		if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
		const key = event.key.toLowerCase();
		if (key !== 'j' && key !== 'k') return;
		const el = event.target as HTMLElement | null;
		if (el?.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;

		const entries = [...document.querySelectorAll<HTMLElement>('article.entry')];
		if (!entries.length) return;
		const OFFSET = 40; // scroll-margin + a little slack
		// The post whose top is at or above the top of the viewport.
		let current = -1;
		entries.forEach((e, n) => {
			if (e.getBoundingClientRect().top <= OFFSET) current = n;
		});

		let target: HTMLElement | null;
		if (key === 'j') {
			target = entries[current + 1] ?? document.getElementById('more-posts');
		} else {
			const top = current >= 0 ? entries[current].getBoundingClientRect().top : 0;
			// Inside a post: back to its title. At a title: the previous post (none before the first).
			target = current >= 0 && top < -OFFSET ? entries[current] : (entries[current - 1] ?? null);
		}
		if (!target) return;
		event.preventDefault();
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
		// Move keyboard focus with the reader so Tab continues from the post they jumped to.
		target.querySelector<HTMLElement>('.title a, a')?.focus({ preventScroll: true });
	}
</script>

<svelte:window onkeydown={onKeydown} />

<h1 class="visually-hidden">{page === 1 ? 'Latest posts' : `Posts, page ${page}`}</h1>
<p class="visually-hidden">Use the arrows beside each title, or press J and K, to move between posts.</p>

{#each posts as post, i (post.slug)}
	{@const following = posts[i + 1]}
	<article class="entry" id="post-{post.slug}">
		<PostFull
			{post}
			jumps={{
				up: posts[i - 1]
					? { href: `#post-${posts[i - 1].slug}`, label: `Previous post: ${posts[i - 1].title}`, key: 'k' }
					: undefined,
				down: following
					? { href: `#post-${following.slug}`, label: `Next post: ${following.title}`, key: 'j' }
					: page < totalPages
						? { href: '#more-posts', label: 'Go to older posts', key: 'j' }
						: undefined
			}}
		/>
		<p class="more"><a href="/blog/{post.slug}#comments">Comments and sharing</a></p>
	</article>
{/each}

{#if totalPages > 1}
	<nav class="pager" id="more-posts" aria-label="More posts">
		{#if page < totalPages}
			<a class="older" href={href(page + 1)}>Older posts</a>
		{/if}
		<span class="count">Page {page} of {totalPages}</span>
		{#if page > 1}
			<a class="newer" href={href(page - 1)}>Newer posts</a>
		{/if}
	</nav>
{/if}

<style>
	.entry,
	.pager {
		scroll-margin-top: 1.5rem;
	}
	.entry + .entry {
		margin-top: 5rem;
	}
	.more {
		margin: 2rem 0 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
	}
	.pager {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		margin-top: 5rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--rule);
		font-family: var(--font-ui);
		font-weight: 600;
	}
	.older {
		grid-column: 1;
	}
	.count {
		grid-column: 2;
		font-weight: 400;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.newer {
		grid-column: 3;
		justify-self: end;
	}
</style>
