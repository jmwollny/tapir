import { Marked } from 'marked';
import { createHighlighter, bundledLanguages } from 'shiki';

const highlighter = await createHighlighter({
	themes: ['github-light', 'github-dark-dimmed'],
	langs: Object.keys(bundledLanguages)
});

const aliases: Record<string, string> = { js: 'javascript', ts: 'typescript', sh: 'bash', shell: 'bash' };

const marked = new Marked({
	gfm: true,
	renderer: {
		code({ text, lang }) {
			let language = (lang ?? '').trim().split(/\s+/)[0].toLowerCase();
			language = aliases[language] ?? language;
			if (!highlighter.getLoadedLanguages().includes(language)) language = 'text';
			const html = highlighter.codeToHtml(text, {
				lang: language,
				themes: { light: 'github-light', dark: 'github-dark-dimmed' },
				defaultColor: false
			});
			const label = language === 'text' ? '' : `<span class="code-lang">${language}</span>`;
			// The button is hidden until JavaScript runs; src/lib/copy-code.ts makes it work.
			const copy = `<button type="button" class="code-copy" aria-live="polite" data-pagefind-ignore>Copy</button>`;
			return `<figure class="code"><div class="code-bar">${label}${copy}</div>${html}</figure>`;
		},
		image({ href, title, text }) {
			const esc = (s: string) => s.replace(/"/g, "&quot;");
			const t = title ? ` title="${esc(title)}"` : '';
			return `<img src="${href}" alt="${esc(text)}"${t} loading="lazy" decoding="async">`;
		}
	}
});

export function renderMarkdown(source: string): string {
	return marked.parse(source, { async: false }) as string;
}
