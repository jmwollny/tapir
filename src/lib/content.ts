import { parse as parseYaml } from 'yaml';
import { renderMarkdown } from './markdown';

export interface PostMeta {
	slug: string;
	title: string;
	date: string; // ISO date
	updated?: string;
	excerpt: string;
	tags: string[];
	draft?: boolean;
	wpId?: number; // original WordPress post ID, used for ?p= redirects
	readingMinutes: number;
}

export interface Post extends PostMeta {
	html: string;
}

const postFiles = import.meta.glob('/src/content/posts/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

const pageFiles = import.meta.glob('/src/content/pages/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

function splitFrontmatter(raw: string): { data: Record<string, unknown>; body: string } {
	const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
	if (!m) return { data: {}, body: raw };
	return { data: (parseYaml(m[1]) ?? {}) as Record<string, unknown>, body: m[2] };
}

function slugFromPath(path: string) {
	return path.split('/').pop()!.replace(/\.md$/, '');
}

function plainText(markdown: string) {
	return markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/[#>*_`~-]/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

function toIsoDate(value: unknown): string {
	if (value instanceof Date) return value.toISOString();
	return new Date(String(value)).toISOString();
}

const posts: Post[] = Object.entries(postFiles)
	.map(([path, raw]) => {
		const { data, body } = splitFrontmatter(raw);
		const text = plainText(body);
		const words = text.split(' ').filter(Boolean).length;
		return {
			slug: (data.slug as string) ?? slugFromPath(path),
			title: String(data.title ?? slugFromPath(path)),
			date: toIsoDate(data.date ?? Date.now()),
			updated: data.updated ? toIsoDate(data.updated) : undefined,
			excerpt: String(data.excerpt ?? (text.length > 220 ? text.slice(0, 217).trimEnd() + '…' : text)),
			tags: ((data.tags as string[]) ?? []).map((t) => String(t)),
			draft: Boolean(data.draft),
			wpId: data.wpId ? Number(data.wpId) : undefined,
			readingMinutes: Math.max(1, Math.round(words / 230)),
			html: renderMarkdown(body)
		};
	})
	.filter((p) => !p.draft)
	.sort((a, b) => b.date.localeCompare(a.date));

export function getPosts(): PostMeta[] {
	return posts.map(({ html: _html, ...meta }) => meta);
}

export const POSTS_PER_PAGE = 5;

/** Full posts for one page of the home page listing (page numbers start at 1). */
export function getPostsPage(page: number) {
	const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
	const start = (page - 1) * POSTS_PER_PAGE;
	return { posts: posts.slice(start, start + POSTS_PER_PAGE), page, totalPages };
}

export function getPost(slug: string): Post | undefined {
	return posts.find((p) => p.slug === slug);
}

/** The posts either side of a post, by date. */
export function getNeighbours(slug: string) {
	const i = posts.findIndex((p) => p.slug === slug);
	const meta = (p?: Post) => (p ? { slug: p.slug, title: p.title } : null);
	return { newer: meta(posts[i - 1]), older: meta(posts[i + 1]) };
}

export function tagSlug(tag: string) {
	return tag
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

export function getTags(): { name: string; slug: string; count: number }[] {
	const map = new Map<string, { name: string; slug: string; count: number }>();
	for (const p of posts)
		for (const t of p.tags) {
			const s = tagSlug(t);
			const e = map.get(s) ?? { name: t, slug: s, count: 0 };
			e.count++;
			map.set(s, e);
		}
	return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getPage(slug: string) {
	const entry = Object.entries(pageFiles).find(([path]) => slugFromPath(path) === slug);
	if (!entry) return undefined;
	const { data, body } = splitFrontmatter(entry[1]);
	return { slug, title: String(data.title ?? slug), html: renderMarkdown(body) };
}

export function getPageSlugs() {
	return Object.keys(pageFiles).map(slugFromPath);
}
