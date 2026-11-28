import { getPosts } from '#lib/content.ts';

export const load = () => ({ posts: getPosts() });
