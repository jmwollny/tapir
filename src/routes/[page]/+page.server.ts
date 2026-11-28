import { error } from '@sveltejs/kit';
import { getPage, getPageSlugs } from '#lib/content.ts';
import type { EntryGenerator } from './$types';

export const entries: EntryGenerator = () => getPageSlugs().map((page) => ({ page }));

export const load = ({ params }) => {
	const page = getPage(params.page);
	if (!page) error(404, 'Page not found');
	return { page };
};
