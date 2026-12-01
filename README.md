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
