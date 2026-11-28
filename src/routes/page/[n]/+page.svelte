<script lang="ts">
	import HomeListing from '#lib/components/HomeListing.svelte';
	import { site } from '#lib/config.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>Page {data.page} | {site.title}</title>
</svelte:head>

<HomeListing posts={data.posts} page={data.page} totalPages={data.totalPages} />
