# HeySolvely Website

The public HeySolvely website and desktop authentication handoff page. The Windows desktop app and overlay live in the sibling `Test-Saas` project.

## Local development

```text
npm install
npm run dev
```

Set the Supabase URL and publishable key in `.env.local`. Environment files and generated `dist/` output are ignored.

## Production build

```text
npm run build
```

## Automatic deployment

Pushes to `main` run the Vercel workflow. The repository needs these one-time settings:

- `VERCEL_ORG_ID` repository variable
- `VERCEL_PROJECT_ID` repository variable
- `VERCEL_TOKEN` repository secret

After those are set, website changes deploy without editing Vercel manually. The Windows download CTA uses the stable latest-release asset from the Test-Saas repository, so desktop overlay updates do not require website edits.
