export const prerender = true;

import { getPageSlugs, getPosts, getTags } from '#lib/content.ts';
import { site } from '#lib/config.ts';

export const GET = () => {
	const urls = [
		{ loc: '/', lastmod: getPosts()[0]?.date },
		{ loc: '/tags' },
		...getPageSlugs().map((s) => ({ loc: `/${s}` })),
		...getPosts().map((p) => ({ loc: `/blog/${p.slug}`, lastmod: p.updated ?? p.date })),
		...getTags().map((t) => ({ loc: `/tags/${t.slug}` }))
	];
	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
	.map(
		(u) =>
			`<url><loc>${site.url}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ''}</url>`
	)
	.join('\n')}
</urlset>`;
	return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
