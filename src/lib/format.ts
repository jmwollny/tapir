const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDate = (iso: string) => fmt.format(new Date(iso));
export const year = (iso: string) => new Date(iso).getFullYear();
/** "1 post", "3 posts". */
export const postCount = (n: number) => `${n} ${n === 1 ? 'post' : 'posts'}`;
