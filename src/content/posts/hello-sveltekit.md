---
title: Placeholder post with some code
date: 2026-11-28
tags: [SvelteKit, Meta]
---

This placeholder post checks the layout and syntax highlighting. It is deleted when the WordPress posts are imported.

## A heading

Some `inline code` and a [link](https://svelte.dev).

```ts
interface Post {
	slug: string;
	title: string;
}

export function byDate(a: Post & { date: string }, b: Post & { date: string }) {
	return b.date.localeCompare(a.date);
}
```

> A blockquote, for good measure.
