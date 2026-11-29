import type { Attachment } from 'svelte/attachments';

const RESET_AFTER = 2000;

/**
 * Makes the "Copy" buttons on code blocks work. The buttons come from the Markdown renderer
 * (hidden until JavaScript runs, via `html.js`), so one delegated listener on the post body
 * covers every block, including after the body's HTML changes.
 */
export const copyCode: Attachment<HTMLElement> = (node) => {
	const timers = new Map<HTMLButtonElement, ReturnType<typeof setTimeout>>();

	async function onClick(event: MouseEvent) {
		const button = (event.target as Element | null)?.closest<HTMLButtonElement>('button.code-copy');
		const pre = button?.closest('figure.code')?.querySelector('pre');
		if (!button || !pre) return;

		let message = 'Copied';
		try {
			await navigator.clipboard.writeText(pre.textContent ?? '');
		} catch {
			// No clipboard access (old browser or permissions): select the code so it can be copied by hand.
			const range = document.createRange();
			range.selectNodeContents(pre);
			getSelection()?.removeAllRanges();
			getSelection()?.addRange(range);
			message = 'Code selected';
		}
		button.textContent = message;
		clearTimeout(timers.get(button));
		timers.set(button, setTimeout(() => (button.textContent = 'Copy'), RESET_AFTER));
	}

	node.addEventListener('click', onClick);
	return () => {
		node.removeEventListener('click', onClick);
		timers.forEach(clearTimeout);
	};
};
