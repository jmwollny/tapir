<script lang="ts">
	import HomeListing from '#lib/components/HomeListing.svelte';
	import { site } from '#lib/config.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
</svelte:head>

<HomeListing posts={data.posts} page={data.page} totalPages={data.totalPages} />
