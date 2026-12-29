# SEO pages

Public pages use shared navigation, crawlable HTML and page-specific metadata. The home page includes a readable fallback while its interactive experience loads. Pricing and download use the same content in the initial HTML and the browser.

## Edit a feature or comparison

1. Update the content in `src/lib/featurePages.ts` or `src/lib/comparisons.ts`.
   Feature pages include example prompts and use `/features/<slug>` by default.
   Set `path` only when a specific public URL is needed.
2. Add or update the matching walkthrough in `src/lib/featureGuides.ts` or `src/lib/comparisonGuides.ts`.
3. Check the title, description, canonical, links, examples, limitations and source URLs. Keep claims aligned with the current product.
4. For a new URL, update `public/sitemap.xml` and add its static rewrite to `vercel.json`.

## Verify before release

Run `npm test`, `npm run build`, `node --experimental-strip-types scripts/check-seo-build.mjs` and `npm run lint`.

The build checks page titles, descriptions, canonicals, headings, links, sitemap entries, static routes and breadcrumbs. Test checkout and downloads with the appropriate environment configured. Check mobile layouts and keyboard navigation.

After release, use Google Search Console URL Inspection to compare the live and indexed versions. Review the Page indexing report for exclusions and the Search results report for query performance. A sitemap entry does not guarantee indexing.

## Test preparation

The exam pages retain their existing questions. Their metadata and navigation can be updated independently. Review question quality and expand the practice sets in the final phase.
