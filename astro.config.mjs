import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import { legacyHeadings } from './src/lib/legacy-headings.mjs';

export default defineConfig({
  site: 'https://www.ichaoran.com',
  trailingSlash: 'always',
  markdown: {
    processor: unified({ rehypePlugins: [legacyHeadings] }),
  },
});
