import { getPosts } from "$lib/posts";

export const load = ({ data }) => ({ ...data, posts: getPosts().slice(0, 3) });
