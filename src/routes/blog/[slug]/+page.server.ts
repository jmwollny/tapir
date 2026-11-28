import { error } from '@sveltejs/kit';
import { getNeighbours, getPost, getPosts } from '#lib/content.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => getPosts().map((p) => ({ slug: p.slug }));

export const load = ({ params }) => {
	const post = getPost(params.slug);
	if (!post) error(404, 'Post not found');
	return { post, ...getNeighbours(params.slug) };
};
