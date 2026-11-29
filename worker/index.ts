/**
 * Cloudflare Worker in front of the static site.
 *
 * Static files in ./build are served by Cloudflare through this Worker. It redirects
 * www.tapir.me.uk to tapir.me.uk, and old WordPress URLs, which were all query
 * strings on the root: /?p=464, /?page_id=12, /?cat=38, /?tag=react,
 * /?feed=rss2. Those are 301-redirected to the new URLs so links and search
 * rankings carry over. Images moved from /wp-content/uploads/ to /images/ (same
 * year/month folders), so old image links are redirected too.
 */
import redirects from './redirects.json';

interface Env {
	ASSETS: { fetch: (req: Request) => Promise<Response> };
}

type Map = Record<string, string>;
const r = redirects as { p: Map; page_id: Map; cat: Map; tag: Map };

function slugify(s: string) {
	return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function oldWordPressTarget(url: URL): string | null {
	const q = url.searchParams;
	if (q.has('p')) return r.p[q.get('p')!] ?? '/';
	if (q.has('page_id')) return r.page_id[q.get('page_id')!] ?? '/';
	if (q.has('cat')) return r.cat[q.get('cat')!] ?? '/tags';
	if (q.has('tag')) {
		// Merged WordPress tags map to their new topic; others keep their slug.
		const slug = slugify(q.get('tag')!);
		return r.tag[slug] ?? `/tags/${slug}`;
	}
	if (q.has('feed')) return '/rss.xml';
	if (q.has('s')) return `/search?q=${encodeURIComponent(q.get('s')!)}`;
	if (q.has('paged')) {
		const n = Number(q.get('paged'));
		return Number.isInteger(n) && n > 1 ? `/page/${n}` : '/';
	}
	if (q.has('m') || q.has('author')) return '/';
	return null;
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		const url = new URL(request.url);
		// Always HTTPS (also set in the Cloudflare dashboard; this works regardless).
		if (url.protocol === 'http:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') {
			url.protocol = 'https:';
			return Response.redirect(url.toString(), 301);
		}
		// One canonical address: www.tapir.me.uk -> tapir.me.uk (same path and query).
		if (url.hostname === 'www.tapir.me.uk') {
			url.hostname = 'tapir.me.uk';
			url.protocol = 'https:';
			return Response.redirect(url.toString(), 301);
		}
		// Old WordPress image paths: /wp-content/uploads/2020/04/x.jpg -> /images/2020/04/x.jpg
		const UPLOADS = '/wp-content/uploads/';
		if (url.pathname.startsWith(UPLOADS)) {
			url.pathname = '/images/' + url.pathname.slice(UPLOADS.length);
			url.search = ''; // WordPress/Jetpack resize parameters (?w=1024) mean nothing here
			return Response.redirect(url.toString(), 301);
		}
		if (url.pathname === '/') {
			const target = oldWordPressTarget(url);
			if (target) return Response.redirect(new URL(target, url.origin).toString(), 301);
		}
		return env.ASSETS.fetch(request);
	}
};
