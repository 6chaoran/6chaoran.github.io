import type { APIContext } from 'astro';
import { getPosts } from '../lib/posts';

export async function GET({ site }: APIContext) {
  const routes = ['/', '/writing/', '/archive/', '/projects/', '/about/', '/about/zh/', '/search/'];
  routes.push(...(await getPosts()).map(post => post.url));
  const entries = routes.map(route => '<url><loc>' + new URL(route, site) + '</loc></url>');
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>',
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
}
