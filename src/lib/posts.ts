import { getCollection } from 'astro:content';
import { parse } from 'yaml';

type PostData = {
  title: string;
  date: Date | string;
  excerpt?: string;
  pillar: string;
  format: string;
  featured?: boolean;
  toc?: boolean;
  recommended?: string[];
  header?: { og_image?: string; teaser?: string };
};

const day = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'Asia/Singapore',
});
const display = new Intl.DateTimeFormat('en-US', {
  year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Singapore',
});

export function readFrontmatter<Metadata>(source: string): { data: Metadata; body: string } {
  const frontmatter = source.match(/^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*(?:\r?\n|$)/m);
  if (!frontmatter || frontmatter.index !== 0) throw new Error('Missing front matter');
  return { data: parse(frontmatter[1]), body: source.slice(frontmatter[0].length) };
}

function metadata(id: string, data: PostData, body: string) {
  const date = new Date(data.date);
  const slug = day.format(date) + '-' + id.slice(11);
  return {
    slug,
    url: '/posts/' + slug + '/',
    date,
    day: day.format(date),
    dateLabel: display.format(date),
    title: data.title,
    description: data.excerpt?.trim() || body.trim().replace(/<[^>]*>|[#*]/g, '').split('\n')[0].slice(0, 180),
    archived: data.pillar === 'archive',
    featured: data.featured === true,
    format: data.format.replaceAll('-', ' '),
    toc: data.toc !== false && data.pillar !== 'archive',
    recommended: data.recommended ?? [],
    image: data.header?.og_image ?? data.header?.teaser,
    readTime: Math.max(1, Math.round(body.trim().split(/\s+/).length / 200)),
  };
}

const htmlPosts = import.meta.glob<string>('../../_posts/*.html', {
  query: '?raw', import: 'default', eager: true,
});

export async function getPosts() {
  const markdown = (await getCollection('posts')).map(entry => ({
    ...metadata(entry.id, entry.data, entry.body ?? ''),
    entry,
    html: undefined,
    source: entry.body ?? '',
  }));
  const html = Object.entries(htmlPosts).map(([path, contents]) => {
    const id = path.split('/').at(-1)!.replace(/\.html$/, '');
    const { data, body } = readFrontmatter<PostData>(contents);
    return { ...metadata(id, data, body), html: body, entry: undefined, source: body };
  });
  return [...markdown, ...html].sort((a, b) => b.date.getTime() - a.date.getTime() || a.slug.localeCompare(b.slug));
}

export type Post = Awaited<ReturnType<typeof getPosts>>[number];
