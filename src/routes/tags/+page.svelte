<script lang="ts">
	import TagCloud from '#lib/components/TagCloud.svelte';
	import { site } from '#lib/config.ts';
	let { data } = $props();
</script>

<svelte:head><title>Topics | {site.title}</title></svelte:head>

<h1>Topics</h1>

{#if data.tags.length}
	<p class="hint">Bigger words have more posts. Choose a topic to see its posts.</p>
	<TagCloud tags={data.tags} />

	<!-- The same topics as a list, for visitors without JavaScript. -->
	<ul class="topic-list">
		{#each data.tags as tag (tag.slug)}
			<li>
				<a href="/tags/{tag.slug}">{tag.name}</a>
				<span>{tag.count} {tag.count === 1 ? 'post' : 'posts'}</span>
			</li>
		{/each}
	</ul>
{:else}
	<p>No topics yet.</p>
{/if}

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 0 0 0.5rem;
	}
	.hint {
		margin: 0 0 1.5rem;
		font-family: var(--font-ui);
		font-size: 0.95rem;
		color: var(--muted);
	}
	/* With JavaScript the cloud (whose words are labelled links) replaces the list. */
	:global(html.js) .topic-list {
		display: none;
	}
	.topic-list {
		list-style: none;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.topic-list a {
		font-family: var(--font-ui);
		font-weight: 650;
		font-size: 1.1rem;
		color: var(--ink);
		text-decoration: none;
		display: inline-block;
		padding: 0.45rem 0.9rem;
		background: var(--saddle);
		border-radius: 999px;
	}
	.topic-list a:hover {
		background: var(--ink);
		color: var(--paper);
	}
	.topic-list span {
		font-family: var(--font-ui);
		font-size: 0.85rem;
		color: var(--muted);
		margin-left: 0.4rem;
	}
</style>
