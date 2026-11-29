export const prerender = true;

import { getPost, getPosts } from '#lib/content.ts';
import { site } from '#lib/config.ts';

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET = () => {
	const items = getPosts()
		.slice(0, 30)
		.map((meta) => {
			const post = getPost(meta.slug)!;
			const link = `${site.url}/blog/${post.slug}`;
			const html = post.html
				// Feed readers can't run the copy script, so drop its button.
				.replace(/<button type="button" class="code-copy"[^>]*>Copy<\/button>/g, '')
				.replace(/(src|href)="\//g, `$1="${site.url}/`);
			return `<item>
	<title>${esc(post.title)}</title>
	<link>${link}</link>
	<guid isPermaLink="true">${link}</guid>
	<pubDate>${new Date(post.date).toUTCString()}</pubDate>
	<description>${esc(post.excerpt)}</description>
	<content:encoded><![CDATA[${html.replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>
	${post.tags.map((t) => `<category>${esc(t)}</category>`).join('')}
</item>`;
		})
		.join('\n');

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
	<title>${esc(site.title)}</title>
	<link>${site.url}</link>
	<description>${esc(site.description)}</description>
	<language>en-gb</language>
	<atom:link href="${site.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
</channel>
</rss>`;
	return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
