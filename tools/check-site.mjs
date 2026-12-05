import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';

const host = 'https://www.ichaoran.com';
const baseline = JSON.parse(readFileSync('tools/post-permalinks.json', 'utf8'));
const errors = [];
const pages = new Map();

function collect(node, info) {
  const attrs = Object.fromEntries((node.attrs ?? []).map(attr => [attr.name, attr.value]));
  if (attrs.id) info.ids.add(attrs.id);
  if (node.tagName === 'link' && attrs.rel === 'canonical') info.canonical = attrs.href;
  if (node.tagName === 'h1') info.title = true;
  if (node.tagName === 'meta' && attrs.property === 'og:title') info.social = true;
  for (const attr of ['href', 'src', 'poster', 'data-src']) {
    if (attrs[attr]) info.links.add(attrs[attr]);
  }
  for (const child of node.childNodes ?? []) collect(child, info);
}

function readPage(path, file) {
  const raw = readFileSync(file, 'utf8');
  const info = { ids: new Set(), links: new Set() };
  collect(parse(raw), info);
  if (!info.title || !info.social || info.canonical !== host + path) errors.push('Missing page metadata: ' + path);
  if (/\bdisqus(?:_thread|\.com)\b/i.test(raw)) errors.push('Comment integration on ' + path);
  pages.set(path, info);
  return info;
}

const postFolders = readdirSync('dist/posts', { withFileTypes: true }).filter(entry => entry.isDirectory());
for (const entry of postFolders) {
  const path = '/posts/' + entry.name + '/';
  readPage(path, join('dist', path, 'index.html'));
}

for (const [path, anchors] of Object.entries(baseline)) {
  const page = pages.get(path);
  if (!page) errors.push('Missing published post URL: ' + path);
  else for (const anchor of Object.keys(anchors)) {
    if (!page.ids.has(anchor)) errors.push('Missing heading anchor: ' + path + '#' + anchor);
  }
}

for (const path of ['/', '/writing/', '/archive/', '/projects/', '/search/', '/about/', '/about/zh/']) {
  readPage(path, join('dist', path, 'index.html'));
}

for (const [path, page] of pages) {
  for (const link of page.links) {
    const target = new URL(link, host + path);
    if (target.origin !== host) continue;
    const file = join('dist', decodeURIComponent(target.pathname));
    const built = existsSync(file) && (statSync(file).isFile() || existsSync(join(file, 'index.html')));
    if (!built) errors.push(path + ' references missing resource: ' + target.pathname);
    const targetPage = pages.get(target.pathname);
    if (target.hash && targetPage && !targetPage.ids.has(decodeURIComponent(target.hash.slice(1)))) {
      errors.push(path + ' references missing anchor: ' + target.pathname + target.hash);
    }
  }
}

const index = JSON.parse(readFileSync('dist/search-index.json', 'utf8'));
const indexed = new Set(index.map(entry => entry.url));
for (const path of pages.keys()) {
  if (path.startsWith('/posts/') && !indexed.has(path)) errors.push('Missing from search: ' + path);
}
const feed = readFileSync('dist/feed.xml', 'utf8');
if (!feed.includes('<entry>')) errors.push('RSS has no posts');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  const anchors = Object.values(baseline).reduce((total, headings) => total + Object.keys(headings).length, 0);
  console.log('Verified ' + Object.keys(baseline).length + ' published URLs, ' + anchors + ' heading anchors, and ' + indexed.size + ' search entries.');
}
