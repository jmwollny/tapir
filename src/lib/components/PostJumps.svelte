<script lang="ts" module>
	export type Jump = { href: string; label: string; key: string };
</script>

<script lang="ts">
	/** Up/down links beside a post title. A missing direction is shown greyed out. */
	let { up, down }: { up?: Jump; down?: Jump } = $props();
</script>

<nav class="jumps" aria-label="Move between posts">
	{#each [{ dir: 'up', jump: up }, { dir: 'down', jump: down }] as { dir, jump }}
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

<style>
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
	a.jump:hover {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--paper);
	}
	svg {
		width: 1.2rem;
		height: 1.2rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	svg.up {
		transform: rotate(180deg);
	}
</style>
