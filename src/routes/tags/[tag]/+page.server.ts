import { error } from '@sveltejs/kit';
import { getPosts, getTags, tagSlug } from '#lib/content.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => getTags().map((t) => ({ tag: t.slug }));

export const load = ({ params }) => {
	const tag = getTags().find((t) => t.slug === params.tag);
	if (!tag) error(404, 'Topic not found');
	return { tag, posts: getPosts().filter((p) => p.tags.some((t) => tagSlug(t) === params.tag)) };
};
