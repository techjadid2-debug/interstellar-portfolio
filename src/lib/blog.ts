import fs from "fs";
import path from "path";
import matter from "gray-matter";

export type PostMeta = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  minutes: number;
};

export type Post = PostMeta & { content: string };

function blogDir(locale: string) {
  return path.join(process.cwd(), "content", "blog", locale);
}

export function getPosts(locale: string): PostMeta[] {
  const dir = blogDir(locale);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx") && !matter(fs.readFileSync(path.join(dir, f), "utf-8")).data.draft)
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf-8");
      const { data, content } = matter(raw);
      return {
        slug: file.replace(/\.mdx$/, ""),
        title: String(data.title ?? file),
        date: String(data.date ?? ""),
        excerpt: String(data.excerpt ?? ""),
        minutes: Math.max(1, Math.round(content.split(/\s+/).length / 200)),
      };
    })
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(locale: string, slug: string): Post | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = path.join(blogDir(locale), `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf-8");
  const { data, content } = matter(raw);
  if (data.draft) return null;
  return {
    slug,
    title: String(data.title ?? slug),
    date: String(data.date ?? ""),
    excerpt: String(data.excerpt ?? ""),
    minutes: Math.max(1, Math.round(content.split(/\s+/).length / 200)),
    content,
  };
}
