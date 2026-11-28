#!/usr/bin/env node
/**
 * Import a WordPress export (WXR .xml) into Markdown files for the SvelteKit site.
 *
 *   npm run import:wp -- <export.xml> [--uploads <path/to/wp-content/uploads>] [--download]
 *
 *  - Posts  -> src/content/posts/<slug>.md (unpublished drafts -> drafts/<slug>.md, gitignored)
 *  - Pages  -> src/content/pages/<slug>.md
 *  - Images -> static/wp-content/uploads/... (same paths as WordPress, so old image links keep working)
 *              copied from --uploads, or fetched from the live site with --download
 *  - Redirect map for old ?p= / ?page_id= / ?cat= URLs -> worker/redirects.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';
import TurndownService from 'turndown';
import { stringify } from 'yaml';

const SITE_HOSTS = ['tapir.me.uk', 'www.tapir.me.uk'];
// WordPress categories and tags are merged into one tidy set of topics.
// Keys are lower-case WordPress names; null drops the term. Unlisted terms pass through unchanged.
const TOPICS = {
	javascript: 'JavaScript',
	ecmascript: 'JavaScript',
	es6: 'JavaScript',
	classes: 'JavaScript',
	inheritance: 'JavaScript',
	prototype: 'JavaScript',
	hoisting: 'JavaScript',
	versions: 'JavaScript',
	features: 'JavaScript',
	json: 'JavaScript',
	'node.js': 'Node.js',
	api: 'APIs',
	rest: 'APIs',
	'web service': 'APIs',
	graphql: 'GraphQL',
	mongodb: 'MongoDB',
	react: 'React',
	state: 'React',
	python: 'Python',
	java: 'Java',
	ai: 'AI',
	pi: 'Raspberry Pi',
	'raspberry pi': 'Raspberry Pi',
	sensehat: 'Raspberry Pi',
	temperature: 'Raspberry Pi',
	'weather station': 'Weather station',
	'data structure': 'Data structures',
	tree: 'Data structures',
	architecture: 'Software design',
	patterns: 'Software design',
	css: 'CSS',
	ui: 'CSS',
	animation: 'CSS',
	chrome: 'Browser extensions',
	extension: 'Browser extensions',
	d3: 'Data visualisation',
	charting: 'Data visualisation',
	visualization: 'Data visualisation',
	tutorial: 'Tutorial',
	article: null
};
const topicFor = (name) => {
	const key = name.toLowerCase();
	return key in TOPICS ? TOPICS[key] : name;
};

const RESERVED = new Set(['blog', 'tags', 'search', 'rss.xml', 'sitemap.xml', 'wp-content', 'pagefind']);

// ---------- args ----------
const args = process.argv.slice(2);
const xmlPath = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--uploads');
const uploadsDir = args.includes('--uploads') ? args[args.indexOf('--uploads') + 1] : null;
const download = args.includes('--download');
if (!xmlPath) {
	console.error('Usage: npm run import:wp -- <export.xml> [--uploads <dir>] [--download]');
	process.exit(1);
}

const root = path.resolve(import.meta.dirname, '..');
const postsDir = path.join(root, 'src/content/posts');
// Unpublished WordPress drafts go here instead: the folder is gitignored, so they stay private.
// To publish one, move it into src/content/posts and remove `draft: true`.
const draftsDir = path.join(root, 'drafts');
const pagesDir = path.join(root, 'src/content/pages');
const staticDir = path.join(root, 'static');

// ---------- parse ----------
const parser = new XMLParser({
	ignoreAttributes: false,
	attributeNamePrefix: '@',
	cdataPropName: false,
	isArray: (name) => ['item', 'category', 'wp:category', 'wp:tag', 'wp:postmeta'].includes(name)
});
const doc = parser.parse(fs.readFileSync(xmlPath, 'utf8'));
const channel = doc.rss.channel;
const items = channel.item ?? [];

const text = (v) => (v == null ? '' : typeof v === 'object' ? String(v['#text'] ?? '') : String(v));

const slugify = (s) =>
	s
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/&[a-z]+;/g, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '')
		.slice(0, 80)
		.replace(/-$/, '');

const decodeEntities = (s) =>
	s
		.replace(/&#8211;/g, '–')
		.replace(/&#8212;/g, '—')
		.replace(/&#8216;|&#8217;/g, '’')
		.replace(/&#8220;|&#8221;/g, '"')
		.replace(/&#038;|&amp;/g, '&')
		.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
		.replace(/&quot;/g, '"')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&nbsp;/g, ' ');

// ---------- HTML clean-up ----------

/** WordPress's wpautop, simplified: classic-editor posts have no <p> tags, just blank lines. */
function autop(html) {
	if (/<p[\s>]/i.test(html)) return html;
	const preserved = [];
	const keep = html.replace(/<pre[\s\S]*?<\/pre>/gi, (m) => `\u0000${preserved.push(m) - 1}\u0000`);
	const blocks = keep
		.split(/\n\s*\n/)
		.map((b) => b.trim())
		.filter(Boolean)
		.map((b) =>
			/^(<\/?(h\d|ul|ol|li|blockquote|figure|table|div|hr|pre)|\u0000)/i.test(b) ? b : `<p>${b.replace(/\n/g, '<br>')}</p>`
		);
	return blocks.join('\n\n').replace(/\u0000(\d+)\u0000/g, (_, i) => preserved[Number(i)]);
}

/** Point every image/link on this site at a root-relative path, dropping Jetpack's i0.wp.com CDN. */
function localiseUrls(html, found) {
	return html.replace(
		/https?:\/\/(?:i[0-3]\.wp\.com\/)?(?:www\.)?tapir\.me\.uk(\/wp-content\/uploads\/[^"'\s?)]+)(\?[^"'\s)]*)?/g,
		(_, p) => {
			found.add(decodeURI(p));
			return p;
		}
	);
}

const LANG_ALIASES = { jscript: 'javascript', js: 'javascript', plain: '', text: '', shell: 'bash', xml: 'html' };
const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const codeBlock = (code, lang = '') => {
	const l = LANG_ALIASES[lang] ?? lang;
	return `<pre><code class="language-${l}">${escapeHtml(code)}</code></pre>`;
};
const blockAttrs = (json) => {
	try {
		return JSON.parse(json);
	} catch {
		return {};
	}
};

/** Replace code-highlighting plugin blocks with plain <pre><code>, using the source code and
 *  language stored in the block's JSON attributes (the rendered HTML is pre-coloured and duplicated). */
function normaliseBlocks(html) {
	return (
		html
			// Code Block Pro: attrs hold {"code": "...", "language": "..."}
			.replace(
				/<!-- wp:kevinbatdorf\/code-block-pro (\{[\s\S]*?\}) (?:\/)?-->([\s\S]*?)<!-- \/wp:kevinbatdorf\/code-block-pro -->/g,
				(_m, json, inner) => {
					const a = blockAttrs(json);
					const code =
						a.code ?? decodeEntities((inner.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/) ?? [])[1] ?? '');
					return codeBlock(code, a.language ?? '');
				}
			)
			// SyntaxHighlighter Evolved / Prismatic: language in attrs, code in the <pre>
			.replace(
				/<!-- wp:(?:syntaxhighlighter\/code|prismatic\/blocks) (\{[\s\S]*?\}) -->\s*<pre[^>]*>(?:<code[^>]*>)?([\s\S]*?)(?:<\/code>)?<\/pre>\s*<!-- \/wp:(?:syntaxhighlighter\/code|prismatic\/blocks) -->/g,
				(_m, json, code) => codeBlock(decodeEntities(code), blockAttrs(json).language ?? '')
			)
			// Jetpack related posts: renders nothing but an empty heading in the export
			.replace(/<!-- wp:jetpack\/related-posts[\s\S]*?<!-- \/wp:jetpack\/related-posts -->/g, '')
	);
}

function stripWordPressCruft(html) {
	return normaliseBlocks(html)
		.replace(/<!--\s*\/?wp:[\s\S]*?-->/g, '') // Gutenberg block comments
		.replace(/<!--more-->/g, '')
		.replace(/\s(?:srcset|sizes|data-(?!enlighter-language|lang\b)[\w-]+)="[^"]*"/g, '')
		.replace(/\[caption[^\]]*\]([\s\S]*?)\[\/caption\]/g, '$1')
		.replace(/\[\/?(code|sourcecode)([^\]]*)\]/g, (m, tag, attrs, offset, str) => {
			// [code lang="js"] shortcodes -> <pre><code class="language-js">
			if (m.startsWith('[/')) return '</code></pre>';
			const lang = (attrs.match(/(?:lang|language)="?(\w+)/) ?? [])[1] ?? '';
			return `<pre><code class="language-${lang}">`;
		});
}

const turndown = new TurndownService({
	headingStyle: 'atx',
	codeBlockStyle: 'fenced',
	bulletListMarker: '-',
	emDelimiter: '_',
	hr: '---'
});

// Text that mentions tags (e.g. "wrap it in <pre> tags") must stay text, not become HTML.
const baseEscape = turndown.escape.bind(turndown);
turndown.escape = (str) => baseEscape(str).replace(/</g, '&lt;');

function codeLanguage(node) {
	const code = node.querySelector?.('code');
	const classes = `${node.getAttribute?.('class') ?? ''} ${code?.getAttribute?.('class') ?? ''}`;
	const m =
		classes.match(/(?:language|lang)-([\w+#-]+)/) ||
		classes.match(/brush:\s*([\w+#-]+)/) ||
		[null, node.getAttribute?.('data-enlighter-language') || code?.getAttribute?.('data-lang')];
	return (m && m[1]) || '';
}

turndown.addRule('codeBlocks', {
	filter: (node) => node.nodeName === 'PRE',
	replacement: (_content, node) => {
		const lang = codeLanguage(node);
		const raw = decodeEntities((node.textContent ?? '').replace(/ /g, ' ')).replace(/\n+$/, '');
		const fence = raw.includes('```') ? '~~~~' : '```';
		return `\n\n${fence}${lang}\n${raw}\n${fence}\n\n`;
	}
});

// Keep figures with captions, tables and embeds as HTML: Markdown can't express them well.
turndown.keep(['iframe', 'video', 'audio', 'table']);
turndown.addRule('figureCaption', {
	filter: (node) => node.nodeName === 'FIGURE' && !!node.querySelector('figcaption') && !node.querySelector('pre'),
	replacement: (_c, node) => `\n\n${node.outerHTML}\n\n`
});

// <code><a href="…">manifest.json</a></code> -> [`manifest.json`](…), not a link trapped inside backticks.
turndown.addRule('linkInCode', {
	filter: (node) =>
		node.nodeName === 'CODE' && node.parentNode?.nodeName !== 'PRE' && !!node.querySelector('a'),
	replacement: (_c, node) => {
		const a = node.querySelector('a');
		return `[\`${node.textContent}\`](${a.getAttribute('href')})`;
	}
});

function toMarkdown(html, foundImages) {
	const cleaned = localiseUrls(autop(stripWordPressCruft(html)), foundImages);
	return turndown
		.turndown(cleaned)
		.replace(/\n{3,}/g, '\n\n')
		.trim();
}

// ---------- terms ----------
const catById = {};
for (const c of channel['wp:category'] ?? []) {
	catById[text(c['wp:term_id'])] = text(c['wp:cat_name']);
}

// ---------- items ----------
const redirects = { p: {}, page_id: {}, cat: {}, tag: {} };
const usedSlugs = { post: new Set(), page: new Set() };
const foundImages = new Set();
const publishedTopics = new Set();
const summary = { post: 0, page: 0, draft: 0, skipped: 0 };

fs.mkdirSync(postsDir, { recursive: true });
fs.mkdirSync(draftsDir, { recursive: true });
fs.mkdirSync(pagesDir, { recursive: true });
// Remove the scaffold placeholders.
for (const f of [path.join(postsDir, 'hello-sveltekit.md'), path.join(pagesDir, 'about.md')])
	if (fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes('Placeholder')) fs.rmSync(f);

for (const item of items) {
	const type = text(item['wp:post_type']);
	const status = text(item['wp:status']);
	if (type !== 'post' && type !== 'page') continue;
	if (!['publish', 'draft', 'private'].includes(status)) {
		summary.skipped++;
		continue;
	}

	const id = text(item['wp:post_id']);
	const title = decodeEntities(text(item.title)).trim() || `Untitled ${id}`;
	// Unpublished pages (e.g. WordPress's default privacy-policy draft) are not imported.
	if (type === 'page' && status !== 'publish') {
		summary.skipped++;
		continue;
	}
	// Pages take their URL from the title (WordPress often leaves slugs like "sample-page-2").
	let slug =
		(type === 'page' ? slugify(title) : slugify(decodeURIComponent(text(item['wp:post_name'])))) ||
		slugify(title) ||
		`post-${id}`;
	if (type === 'page' && RESERVED.has(slug)) slug = `${slug}-page`;
	while (usedSlugs[type].has(slug)) slug = `${slug}-${id}`;
	usedSlugs[type].add(slug);

	// Only published content's images are copied into static/ (the repo is public). A draft's
	// images keep their /wp-content/uploads/ paths; copy them over when the draft is published.
	const body = toMarkdown(text(item['content:encoded']), status === 'publish' ? foundImages : new Set());
	const excerptHtml = text(item['excerpt:encoded']).trim();

	if (type === 'page') {
		fs.writeFileSync(path.join(pagesDir, `${slug}.md`), `---\n${stringify({ title, wpId: Number(id) })}---\n\n${body}\n`);
		redirects.page_id[id] = `/${slug}`;
		summary.page++;
		continue;
	}

	const tags = [];
	for (const c of item.category ?? []) {
		const original = decodeEntities(text(c)).trim();
		if (!original || /^uncategori[sz]ed$/i.test(original)) continue;
		const topic = topicFor(original);
		// Old /?tag=<slug> links go to the merged topic (or the topic index if the term was dropped).
		if (c['@domain'] === 'post_tag') {
			const oldSlug = text(c['@nicename']) || slugify(original);
			const target = topic ? `/tags/${slugify(topic)}` : '/tags';
			if (target !== `/tags/${oldSlug}`) redirects.tag[oldSlug] = target;
		}
		if (topic && !tags.includes(topic)) tags.push(topic);
	}
	tags.sort((a, b) => (a === 'Tutorial') - (b === 'Tutorial') || a.localeCompare(b));

	const date = text(item['wp:post_date_gmt']).startsWith('0000')
		? text(item['wp:post_date'])
		: text(item['wp:post_date_gmt']) + 'Z';
	const fm = {
		title,
		date: new Date(date.replace(' ', 'T')).toISOString(),
		tags,
		wpId: Number(id)
	};
	if (excerptHtml) fm.excerpt = decodeEntities(excerptHtml.replace(/<[^>]+>/g, '')).trim();
	if (status !== 'publish') {
		fm.draft = true;
		summary.draft++;
	} else {
		redirects.p[id] = `/blog/${slug}`;
		for (const t of tags) publishedTopics.add(`/tags/${slugify(t)}`);
	}

	const outDir = fm.draft ? draftsDir : postsDir;
	fs.writeFileSync(path.join(outDir, `${slug}.md`), `---\n${stringify(fm)}---\n\n${body}\n`);
	summary.post++;
}

for (const [id, name] of Object.entries(catById)) {
	if (/^uncategori[sz]ed$/i.test(name)) continue;
	const topic = topicFor(name);
	redirects.cat[id] = topic ? `/tags/${slugify(topic)}` : '/tags';
}
// A topic page only exists if a published post uses it; otherwise send old links to /tags.
for (const kind of ['tag', 'cat'])
	for (const [k, target] of Object.entries(redirects[kind]))
		if (target !== '/tags' && !publishedTopics.has(target)) redirects[kind][k] = '/tags';
fs.writeFileSync(path.join(root, 'worker/redirects.json'), JSON.stringify(redirects, null, '\t') + '\n');

// ---------- images ----------
// Posts reference resized copies (photo-1024x559.png). Also keep each full-size original,
// since old links from search engines or social shares may point straight at it.
for (const rel of [...foundImages]) {
	const original = rel.replace(/-\d+x\d+(\.\w+)$/, '$1');
	if (original !== rel && uploadsDir && fs.existsSync(path.join(uploadsDir, original.replace(/^\/wp-content\/uploads\//, ''))))
		foundImages.add(original);
}
let copied = 0;
let downloaded = 0;
const missing = [];
for (const rel of foundImages) {
	const dest = path.join(staticDir, rel);
	if (fs.existsSync(dest)) continue;
	fs.mkdirSync(path.dirname(dest), { recursive: true });
	const local = uploadsDir && path.join(uploadsDir, rel.replace(/^\/wp-content\/uploads\//, ''));
	if (local && fs.existsSync(local)) {
		fs.copyFileSync(local, dest);
		copied++;
	} else if (download) {
		try {
			const res = await fetch(`https://${SITE_HOSTS[0]}${encodeURI(rel)}`);
			if (!res.ok) throw new Error(String(res.status));
			fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
			downloaded++;
		} catch (e) {
			missing.push(`${rel} (${e.message})`);
		}
	} else {
		missing.push(rel);
	}
}

console.log(`Imported ${summary.post} posts (${summary.draft} drafts) and ${summary.page} pages.`);
console.log(`Images: ${foundImages.size} referenced, ${copied} copied, ${downloaded} downloaded.`);
console.log(`Redirects: ${Object.keys(redirects.p).length} posts, ${Object.keys(redirects.page_id).length} pages, ${Object.keys(redirects.cat).length} categories.`);
if (missing.length) {
	console.log(`\n${missing.length} images not found${download ? '' : ' (re-run with --uploads <dir> or --download)'}:`);
	for (const m of missing.slice(0, 20)) console.log(`  ${m}`);
	if (missing.length > 20) console.log(`  …and ${missing.length - 20} more`);
}
