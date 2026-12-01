import { getPosts } from "$lib/posts";

export const load = () => ({ posts: getPosts().slice(0, 3) });
