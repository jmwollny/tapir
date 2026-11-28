<script lang="ts">
	let { value = '' }: { value?: string } = $props();
</script>

<form class="search" action="/search" method="get" role="search">
	<label for="site-search" class="visually-hidden">Search the blog</label>
	<input id="site-search" type="search" name="q" {value} placeholder="Search the blog" autocomplete="off" />
	<button type="submit">Search</button>
</form>

<style>
	.search {
		display: flex;
		border: 1px solid var(--saddle-strong);
		border-radius: 8px;
		background: var(--paper);
		overflow: hidden;
	}
	.search:focus-within {
		border-color: var(--ink);
	}
	input {
		flex: 1;
		min-width: 0;
		border: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-family: var(--font-ui);
		font-size: 0.95rem;
		padding: 0.6rem 0.75rem;
	}
	input:focus {
		outline: none;
	}
	button {
		border: 0;
		background: var(--ink);
		color: var(--paper);
		font-family: var(--font-ui);
		font-weight: 600;
		font-size: 0.9rem;
		padding: 0 1rem;
		cursor: pointer;
	}
	button:hover {
		background: var(--link);
	}
</style>
