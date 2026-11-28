<script lang="ts">
	import { giscus } from '#lib/config.ts';

	let container = $state<HTMLDivElement>();
	const enabled = Boolean(giscus.repoId && giscus.categoryId);

	$effect(() => {
		if (!enabled || !container) return;
		const s = document.createElement('script');
		s.src = 'https://giscus.app/client.js';
		s.async = true;
		s.crossOrigin = 'anonymous';
		const attrs: Record<string, string> = {
			'data-repo': giscus.repo,
			'data-repo-id': giscus.repoId,
			'data-category': giscus.category,
			'data-category-id': giscus.categoryId,
			'data-mapping': 'pathname',
			'data-strict': '1',
			'data-reactions-enabled': '1',
			'data-emit-metadata': '0',
			'data-input-position': 'top',
			'data-theme': 'preferred_color_scheme',
			'data-lang': 'en',
			'data-loading': 'lazy'
		};
		for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
		container.replaceChildren(s);
	});
</script>

{#if enabled}
	<section class="comments" aria-label="Comments">
		<h2>Comments</h2>
		<div bind:this={container}></div>
	</section>
{/if}

<style>
	.comments {
		margin-top: 4rem;
	}
	h2 {
		font-size: 1.25rem;
		margin-bottom: 1rem;
	}
</style>
