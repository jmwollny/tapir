<script lang="ts">
	/** Floating "Back to top" button; appears once the reader is well into the page. */
	let visible = $state(false);

	$effect(() => {
		let frame = 0;
		const check = () => {
			frame = 0;
			visible = window.scrollY > window.innerHeight * 1.2;
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(check);
		};
		check();
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(frame);
		};
	});

	function toTop(event: MouseEvent) {
		event.preventDefault();
		const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
		window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
		// Return keyboard focus to the start of the page.
		document.querySelector<HTMLElement>('.wordmark')?.focus({ preventScroll: true });
		history.replaceState(history.state, '', location.pathname + location.search);
	}
</script>

<a class="to-top" class:visible href="#top" onclick={toTop} aria-label="Back to top" title="Back to top" tabindex={visible ? 0 : -1} aria-hidden={!visible}>
	<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6" /></svg>
</a>

<style>
	.to-top {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 5;
		display: grid;
		place-items: center;
		width: 2.9rem;
		height: 2.9rem;
		border-radius: 50%;
		background: var(--ink);
		color: var(--paper);
		box-shadow: 0 0 0 3px var(--paper);
		opacity: 0;
		transform: translateY(0.5rem);
		pointer-events: none;
		transition:
			opacity 0.2s ease,
			transform 0.2s ease,
			background-color 0.15s ease;
	}
	.to-top.visible {
		opacity: 1;
		transform: none;
		pointer-events: auto;
	}
	.to-top:hover {
		background: var(--link);
	}
	svg {
		width: 1.3rem;
		height: 1.3rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.25;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
</style>
