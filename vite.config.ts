import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			// Every page is prerendered to static HTML in ./build, served by Cloudflare.
			// The small Worker in ./worker only handles old WordPress URLs.
			adapter: adapter({ pages: 'build', assets: 'build', fallback: '404.html', strict: true }),
			prerender: { entries: ['*', '/rss.xml', '/sitemap.xml'], handleHttpError: 'warn', handleMissingId: 'warn' }
		})
	]
});
