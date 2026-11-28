import { error, redirect } from '@sveltejs/kit';
import { getPostsPage } from '#lib/content.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => {
	const { totalPages } = getPostsPage(1);
	return Array.from({ length: totalPages - 1 }, (_, i) => ({ n: String(i + 2) }));
};

export const load = ({ params }) => {
	const n = Number(params.n);
	if (n === 1) redirect(301, '/');
	const result = getPostsPage(n);
	if (!Number.isInteger(n) || n < 1 || n > result.totalPages) error(404, 'Page not found');
	return result;
};
