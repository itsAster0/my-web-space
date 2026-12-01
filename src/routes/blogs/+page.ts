import { getPosts } from "$lib/posts";

export const load = () => ({ posts: getPosts() });
