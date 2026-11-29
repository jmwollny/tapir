<script lang="ts">
	/**
	 * Topic word cloud, after https://gist.github.com/joews/9697914 (d3 v3 + d3.layout.cloud),
	 * rebuilt on d3 v7 modules and d3-cloud 2 (CloudLayout: create sprites, place them, draw).
	 *
	 * Word size encodes how many posts use the topic. Colour stays in the site's text inks
	 * (most-used topics in --ink, single-post topics in --muted); hover/focus shows the count.
	 * The layout needs canvas text measurement, so it runs in the browser only; the plain
	 * list rendered by the parent page is the no-JS and screen-reader equivalent.
	 */
	import { onMount } from 'svelte';
	import { postCount } from '#lib/format.ts';
	import { prefersReducedMotion } from '#lib/motion.ts';

	type Tag = { name: string; slug: string; count: number };
	type Word = { text: string; slug: string; count: number; size: number; x: number; y: number; rotate: number };

	let { tags }: { tags: Tag[] } = $props();

	let container = $state<HTMLDivElement>();
	let ready = $state(false);
	let tip = $state<{ text: string; x: number; y: number } | null>(null);

	const FONT = 'Schibsted Grotesk Variable';
	const WEIGHT = 750;

	/** Deterministic pseudo-random so the cloud lays out the same way on every visit. */
	function seeded(seed: number) {
		return () => {
			seed = (seed * 1664525 + 1013904223) % 4294967296;
			return seed / 4294967296;
		};
	}

	onMount(() => {
		let cancelled = false;
		let lastWidth = 0;
		let timer: ReturnType<typeof setTimeout>;

		async function render() {
			if (!container) return;
			const width = Math.round(container.clientWidth);
			if (!width || width === lastWidth) return;
			lastWidth = width;

			const [{ default: CloudLayout }, { select }, { scaleSqrt }] = await Promise.all([
				import('d3-cloud'),
				import('d3-selection'),
				import('d3-scale'),
				import('d3-transition')
			]);
			await document.fonts.load(`${WEIGHT} 32px "${FONT}"`);
			if (cancelled || !container) return;

			const height = Math.round(Math.max(320, Math.min(560, width * 0.62)));
			const max = Math.max(...tags.map((t) => t.count));
			const size = scaleSqrt()
				.domain([1, Math.max(2, max)])
				.range([Math.max(13, width / 48), Math.max(34, width / 9)]);
			const reduceMotion = prefersReducedMotion();

			const random = seeded(42);
			const layout = new CloudLayout().size([width, height]).overflow(false).random(random);

			// Biggest topics first so they get the centre. As in the gist, words are horizontal
			// or vertical; here about a third of the single-post topics are vertical.
			const placed: Word[] = [];
			for (const t of [...tags].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))) {
				const sprite = layout.getSprite(t.name, {
					datum: t,
					font: FONT,
					weight: WEIGHT,
					size: Math.round(size(t.count)),
					// Multi-post topics stay horizontal so the biggest words are easy to read.
					rotate: t.count === 1 && random() < 0.33 ? 90 : 0,
					padding: 4
				});
				const p = sprite && layout.place(sprite);
				if (p) placed.push({ text: t.name, slug: t.slug, count: t.count, size: p.size, x: p.x, y: p.y, rotate: p.rotate });
			}
			draw(placed, width, height);

			function draw(placed: Word[], w: number, h: number) {
				if (cancelled || !container) return;
				const svg = select(container)
					.selectAll<SVGSVGElement, null>('svg')
					.data([null])
					.join('svg')
					.attr('viewBox', `0 0 ${w} ${h}`)
					.attr('width', w)
					.attr('height', h)
					.attr('role', 'group')
					.attr('aria-label', 'Topics sized by number of posts');
				const g = svg
					.selectAll<SVGGElement, null>('g')
					.data([null])
					.join('g')
					.attr('transform', `translate(${w / 2},${h / 2})`);

				const links = g
					.selectAll<SVGAElement, Word>('a')
					.data(placed, (d) => d.slug)
					.join(
						(enter) => {
							const a = enter.append('a').attr('href', (d) => `/tags/${d.slug}`);
							a.append('text')
								.attr('text-anchor', 'middle')
								.attr('font-size', 1)
								.attr('fill-opacity', 0)
								.text((d) => d.text);
							return a;
						},
						(update) => update,
						(exit) => exit.remove()
					)
					.attr('aria-label', (d) => `${d.text}, ${postCount(d.count)}`)
					.attr('class', (d) => (d.count > 1 ? 'word strong' : 'word'))
					.on('mouseenter focus', (event: MouseEvent | FocusEvent, d) => {
						const box = (event.currentTarget as SVGAElement).getBoundingClientRect();
						const host = container!.getBoundingClientRect();
						tip = {
							text: postCount(d.count),
							x: box.left + box.width / 2 - host.left,
							y: box.top - host.top
						};
					})
					.on('mouseleave blur', () => (tip = null));

				links
					.select('text')
					.style('font-family', `"${FONT}", system-ui, sans-serif`)
					.style('font-weight', WEIGHT)
					.transition()
					.duration(reduceMotion ? 0 : 600)
					.attr('font-size', (d) => d.size)
					.attr('fill-opacity', 1)
					.attr('transform', (d) => `translate(${d.x},${d.y})rotate(${d.rotate})`);

				ready = true;
			}
		}

		render();
		const ro = new ResizeObserver(() => {
			clearTimeout(timer);
			timer = setTimeout(render, 150);
		});
		if (container) ro.observe(container);
		return () => {
			cancelled = true;
			clearTimeout(timer);
			ro.disconnect();
		};
	});
</script>

<div class="cloud" class:ready bind:this={container}>
	{#if tip}
		<div class="tip" style:left="{tip.x}px" style:top="{tip.y}px" role="status">{tip.text}</div>
	{/if}
</div>

<style>
	.cloud {
		position: relative;
		width: 100%;
		min-height: 320px;
	}
	.cloud :global(svg) {
		display: block;
		max-width: 100%;
		height: auto;
		overflow: visible;
	}
	.cloud :global(.word text) {
		fill: var(--muted);
		letter-spacing: -0.02em;
		transition: fill 0.15s ease;
	}
	.cloud :global(.word.strong text) {
		fill: var(--ink);
	}
	.cloud :global(.word:hover text),
	.cloud :global(.word:focus text) {
		fill: var(--link);
	}
	.cloud :global(.word:focus) {
		outline: none;
	}
	.cloud :global(.word:focus-visible text) {
		text-decoration: underline;
		text-decoration-color: var(--focus);
		text-decoration-thickness: 3px;
	}
	.tip {
		position: absolute;
		transform: translate(-50%, calc(-100% - 6px));
		pointer-events: none;
		background: var(--ink);
		color: var(--paper);
		font-family: var(--font-ui);
		font-size: 0.8rem;
		font-weight: 600;
		white-space: nowrap;
		padding: 0.25rem 0.55rem;
		border-radius: 6px;
	}
</style>
