import { render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';

function xml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

export async function GET({ site }: APIContext) {
  const home = new URL('/', site).href;
  const feed = new URL('/feed.xml', site).href;
  const posts = (await getPosts()).slice(0, 10);
  const container = await AstroContainer.create();
  const entries = await Promise.all(posts.map(async post => {
    const alternate = new URL(post.url, site).href;
    // Jekyll used its undated post ID as the Atom ID.
    const id = new URL('/posts/' + post.slug.slice(11), site).href;
    const date = post.date.toISOString();
    const rendered = post.entry ? await render(post.entry) : undefined;
    const body = rendered ? await container.renderToString(rendered.Content) : post.description;
    return [
      '<entry>',
      '  <title>' + xml(post.title) + '</title>',
      '  <id>' + xml(id) + '</id>',
      '  <link rel="alternate" type="text/html" href="' + xml(alternate) + '"/>',
      '  <published>' + date + '</published>',
      '  <updated>' + date + '</updated>',
      '  <summary>' + xml(post.description) + '</summary>',
      '  <content type="html" xml:base="' + xml(alternate) + '">' + xml(body) + '</content>',
      '</entry>',
    ].join('\n');
  }));
  return new Response([
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    '<title>Chaoran’s Applied AI Notes</title>',
    '<subtitle>Practical notes on building applied AI.</subtitle>',
    '<id>' + xml(feed) + '</id>',
    '<link rel="self" type="application/atom+xml" href="' + xml(feed) + '"/>',
    '<link rel="alternate" href="' + xml(home) + '"/>',
    '<updated>' + (posts[0]?.date ?? new Date(0)).toISOString() + '</updated>',
    '<author><name>Chaoran Liu</name></author>',
    ...entries,
    '</feed>',
  ].join('\n'), { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
