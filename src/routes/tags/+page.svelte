<script lang="ts">
	import { site } from '#lib/config.ts';
	let { data } = $props();
</script>

<svelte:head><title>Topics | {site.title}</title></svelte:head>

<div class="wrap">
	<h1>Topics</h1>
	{#if data.tags.length}
		<ul>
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
</div>

<style>
	h1 {
		font-size: clamp(2rem, 1.5rem + 2vw, 3rem);
		margin: 2.5rem 0 2rem;
	}
	ul {
		list-style: none;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	li a {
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
	li a:hover {
		background: var(--ink);
		color: var(--paper);
	}
	li span {
		font-family: var(--font-ui);
		font-size: 0.85rem;
		color: var(--muted);
		margin-left: 0.4rem;
	}
</style>
