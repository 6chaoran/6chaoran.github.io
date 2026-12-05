# Chaoran's Applied AI Notes

Astro source for <https://www.ichaoran.com>.

## Development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm run build
npm run check:site
```

Write articles in `_posts/`. The publishing guide describes front matter, featured articles, and the archive. Existing interactive HTML posts and their models live in `_posts/` and `public/assets/`. Astro publishes the latter at `/assets/`.

GitHub Actions checks the static build on pull requests and deploys successful builds from `main` to GitHub Pages. `tools/post-permalinks.json` records the published article URLs and heading anchors from before the migration. The site check verifies those URLs and anchors, internal references, page metadata, and search coverage.

The search page uses the existing Algolia search-only configuration and a local index generated from every post. The local index covers new posts as soon as the site is built.
