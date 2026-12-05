# Publishing guide

Add a Markdown file to `_posts/` using the `YYYY-MM-DD-slug.md` naming convention. Include `title`, `date`, `pillar`, `format`, and an `excerpt` in its YAML front matter. Use `featured: true` for pieces selected for the homepage and `pillar: archive` for pieces that belong in the archive. Add `recommended` as a list of existing article URLs to link to further reading.

## Figures and code

Store figures under `public/assets/images/posts/` and reference them from Markdown with absolute site paths such as `/assets/images/posts/example.png`. Provide alt text. For captions use an HTML `figure` with a `figcaption`. Use fenced code blocks with an explicit language.

The homepage displays text excerpts. Set `header.og_image` in front matter to supply a social sharing image where appropriate.

## Before publishing

1. Check titles, heading order, image descriptions, and external references.
2. Check code and images for credentials, internal endpoints, or customer data.
3. Run `npm run build` and `npm run check:site`.
4. Open the article in the local preview and check light and dark modes on desktop and mobile.
