<script lang="ts">
	import type { Post } from '#lib/content.ts';
	import { tagSlug } from '#lib/content.ts';
	import { formatDate } from '#lib/format.ts';

	type Jump = { href: string; label: string; key: string };

	let {
		post,
		linkTitle = true,
		level = 'h2',
		jumps
	}: {
		post: Post;
		linkTitle?: boolean;
		level?: 'h1' | 'h2';
		/** Optional up/down links shown beside the title (used on the home page listing). */
		jumps?: { up?: Jump; down?: Jump };
	} = $props();
</script>

<header class="post-head">
	<div class="title-row">
		<svelte:element this={level} class="title">
			{#if linkTitle}<a href="/blog/{post.slug}">{post.title}</a>{:else}{post.title}{/if}
		</svelte:element>
		{#if jumps}
			<nav class="jumps" aria-label="Move between posts">
				{#each [{ dir: 'up', jump: jumps.up }, { dir: 'down', jump: jumps.down }] as { dir, jump }}
					{#if jump}
						<a
							class="jump"
							href={jump.href}
							aria-label={jump.label}
							aria-keyshortcuts={jump.key}
							title="{jump.label} ({jump.key.toUpperCase()})"
						>
							<svg viewBox="0 0 24 24" aria-hidden="true" class:up={dir === 'up'}>
								<path d="M12 5v14M6 13l6 6 6-6" />
							</svg>
						</a>
					{:else}
						<!-- Nothing further in this direction: shown greyed out, skipped by assistive tech. -->
						<span class="jump disabled" aria-hidden="true">
							<svg viewBox="0 0 24 24" class:up={dir === 'up'}>
								<path d="M12 5v14M6 13l6 6 6-6" />
							</svg>
						</span>
					{/if}
				{/each}
			</nav>
		{/if}
	</div>
	<p class="meta">
		<time datetime={post.date}>{formatDate(post.date)}</time>
		<span>{post.readingMinutes} min read</span>
	</p>
	{#if post.tags.length}
		<ul class="tags" aria-label="Topics">
			{#each post.tags as tag}
				<li><a href="/tags/{tagSlug(tag)}">{tag}</a></li>
			{/each}
		</ul>
	{/if}
</header>

<div class="prose">
	{@html post.html}
</div>

<style>
	.post-head {
		padding-bottom: 1.5rem;
		margin-bottom: 2rem;
		border-bottom: 4px solid var(--saddle);
	}
	.title-row {
		display: flex;
		align-items: flex-start;
		gap: 1rem;
	}
	.title {
		flex: 1;
		font-size: clamp(1.8rem, 1.3rem + 2vw, 2.6rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 1.08;
		margin: 0 0 0.9rem;
	}
	.title a {
		color: var(--ink);
		text-decoration: none;
	}
	.title a:hover {
		color: var(--link);
	}
	.jumps {
		flex: none;
		display: flex;
		gap: 0.4rem;
		margin-top: 0.2rem;
	}
	.jump {
		flex: none;
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 50%;
		border: 2px solid var(--saddle-strong);
		color: var(--ink);
		transition:
			background-color 0.15s ease,
			border-color 0.15s ease,
			color 0.15s ease;
	}
	.jump.disabled {
		color: var(--saddle-strong);
		border-color: var(--saddle);
		cursor: default;
	}
	.jump svg.up {
		transform: rotate(180deg);
	}
	a.jump:hover {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}
	.jump svg {
		width: 1.2rem;
		height: 1.2rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.meta {
		display: flex;
		gap: 1.25rem;
		margin: 0;
		font-family: var(--font-ui);
		font-size: 0.9rem;
		color: var(--muted);
	}
	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		list-style: none;
		padding: 0;
		margin: 0.9rem 0 0;
	}
	.tags a {
		display: inline-block;
		font-family: var(--font-ui);
		font-size: 0.8rem;
		font-weight: 600;
		color: var(--ink);
		text-decoration: none;
		padding: 0.2rem 0.65rem;
		border-radius: 999px;
		background: var(--saddle);
	}
	.tags a:hover {
		background: var(--ink);
		color: var(--paper);
	}
</style>
