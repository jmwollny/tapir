<script lang="ts">
	import TagCloud from '#lib/components/TagCloud.svelte';
	import TopicPills from '#lib/components/TopicPills.svelte';
	import { site } from '#lib/config.ts';
	let { data } = $props();
</script>

<svelte:head><title>Topics | {site.title}</title></svelte:head>

<h1>Topics</h1>

{#if data.tags.length}
	<p class="hint">Bigger words have more posts. Choose a topic to see its posts.</p>
	<TagCloud tags={data.tags} />

	<!-- The same topics as a list, for visitors without JavaScript. -->
	<div class="topic-list"><TopicPills topics={data.tags} large /></div>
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
</style>
