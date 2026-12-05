import { basename, extname } from 'node:path';
import { readFileSync } from 'node:fs';

const manifest = JSON.parse(readFileSync(new URL('../../tools/post-permalinks.json', import.meta.url), 'utf8'));
const anchorsBySlug = new Map(
  Object.entries(manifest).map(([url, anchors]) => [url.split('/')[2].slice(11), anchors])
);

function normalize(text) {
  return text.normalize('NFKD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

function textOf(node) {
  return node.value ?? node.children?.map(textOf).join('') ?? '';
}

export function legacyHeadings() {
  return (tree, file) => {
    const path = file.path ?? '';
    const anchors = anchorsBySlug.get(basename(path, extname(path)).slice(11));
    if (!anchors) return;

    const candidates = new Map();
    for (const [id, text] of Object.entries(anchors)) {
      const key = normalize(text);
      const ids = candidates.get(key) ?? [];
      ids.push(id);
      candidates.set(key, ids);
    }
    function visit(node) {
      if (/^h[1-6]$/.test(node.tagName ?? '')) {
        const id = candidates.get(normalize(textOf(node)))?.shift();
        if (id) node.properties = { ...node.properties, id };
      }
      node.children?.forEach(visit);
    }
    visit(tree);
  };
}
