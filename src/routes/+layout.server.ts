import { getPosts } from '#lib/content.ts';

export const load = () => ({
	recent: getPosts()
		.slice(0, 5)
		.map(({ slug, title, date, readingMinutes }) => ({ slug, title, date, readingMinutes }))
});
