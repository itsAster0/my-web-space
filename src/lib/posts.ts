type BlogModule = {
  meta?: {
    title?: string;
    description?: string;
    date?: string;
  };
};

export type Post = {
  title: string;
  description: string;
  date: string;
  href: string;
};

/** Every post under src/routes/blog/<slug>/meta.ts, newest first. */
export function getPosts(): Post[] {
  const modules = import.meta.glob<BlogModule>("/src/routes/blog/**/meta.ts", {
    eager: true,
  });

  return Object.entries(modules)
    .map(([path, module]) => {
      const slug = path
        .replace("/src/routes/blog/", "")
        .replace("/meta.ts", "");
      return {
        title: module.meta?.title ?? slug,
        description: module.meta?.description ?? "",
        date: module.meta?.date ?? "",
        href: `/blog/${slug}`,
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
