import { getTags } from '#lib/content.ts';

export const load = () => ({ tags: getTags() });
