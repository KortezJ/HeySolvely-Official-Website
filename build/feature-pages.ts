import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer, type Plugin } from 'vite'
import { FeaturePageBody } from '../src/components/FeaturePageBody.tsx'
import { ComparisonIndexBody, ComparisonPageBody } from '../src/components/ComparisonPageBody.tsx'
import { SeoNavbar } from '../src/components/SeoNavbar.tsx'
import { featurePagePath, featurePages } from '../src/lib/featurePages.ts'
import { comparisons } from '../src/lib/comparisons.ts'
import { SITE_URL } from '../src/lib/siteUrl.ts'
import { publicPageSeo } from '../src/lib/publicPages.ts'
import { withSeoBreadcrumbs } from '../src/lib/seoStructuredData.ts'
import { homeSchema } from '../src/lib/homeSchema.ts'
import { PricingPageBody } from '../src/components/PricingPageBody.tsx'
import { DownloadPageBody } from '../src/components/DownloadPageBody.tsx'

const comparisonIndexDescription = publicPageSeo.compare.description

type SeoDocument = {
  path: string
  title: string
  description: string
  body: ReactNode
  collection?: boolean
  className?: string
}

function getDocuments(macDownloadUrl?: string): SeoDocument[] {
  return [
  ...featurePages.map(page => ({
    path: featurePagePath(page),
    title: page.seoTitle,
    description: page.seoDescription,
    body: createElement(FeaturePageBody, { feature: page }),
  })),
  {
    path: '/compare',
    title: publicPageSeo.compare.title,
    description: comparisonIndexDescription,
    body: createElement(ComparisonIndexBody),
    collection: true,
  },
  {
    path: '/pricing',
    ...publicPageSeo.pricing,
    body: createElement(PricingPageBody),
  },
  {
    path: '/download',
    ...publicPageSeo.download,
    className: 'search-landing feature-detail-page download-guide-page',
    body: createElement(DownloadPageBody, { macUrl: macDownloadUrl }),
  },
  ...comparisons.map(comparison => ({
    path: '/compare/' + comparison.slug,
    title: comparison.seoTitle,
    description: comparison.seoDescription,
    body: createElement(ComparisonPageBody, { comparison }),
  })),
  ]
}

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]!)

function renderDocument(template: string, document: SeoDocument) {
  const url = SITE_URL + document.path
  const schema = {
    '@context': 'https://schema.org',
    '@type': document.collection ? 'CollectionPage' : 'WebPage',
    '@id': url + (document.collection ? '#collection' : '#webpage'),
    name: document.title,
    url,
    description: document.description,
    isPartOf: { '@id': SITE_URL + '/#website' },
    ...(!document.collection ? { about: { '@id': SITE_URL + '/#software' } } : {}),
  }
  const body = renderToStaticMarkup(createElement('div', { className: document.className || 'search-landing feature-detail-page' },
    createElement(SeoNavbar, { currentPath: document.path }),
    document.body,
  ))
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing page root in HTML template')
  return template
    .replace(/<title>[^<]*<\/title>/, '<title>' + escapeHtml(document.title) + '</title>')
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, '<meta name="description" content="' + escapeHtml(document.description) + '" />')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, '<link rel="canonical" href="' + url + '" />')
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, '<meta property="og:title" content="' + escapeHtml(document.title) + '" />')
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, '<meta property="og:description" content="' + escapeHtml(document.description) + '" />')
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, '<meta property="og:url" content="' + url + '" />')
    .replace('</head>', '<meta name="twitter:title" content="' + escapeHtml(document.title) + '" /><meta name="twitter:description" content="' + escapeHtml(document.description) + '" /><script id="page-structured-data" type="application/ld+json">' + JSON.stringify(withSeoBreadcrumbs(schema, document.path)).replace(/</g, '\\u003c') + '</script>\n  </head>')
    .replace('<div id="root"></div>', '<div id="root">' + body + '</div>')
}

function renderHomeDocument(template: string, body: string) {
  if (!template.includes('<div id="root"></div>')) throw new Error('Missing page root in HTML template')
  const preloadLinks = body.match(/^(?:<link rel="preload"[^>]*\/>)+/)?.[0] ?? ''
  const content = body.slice(preloadLinks.length)
  return template
    .replace('</head>', () => preloadLinks + '<script id="page-structured-data" type="application/ld+json">' + JSON.stringify(homeSchema).replace(/</g, '\\u003c') + '</script>\n  </head>')
    .replace('<div id="root"></div>', () => '<div id="root" data-home-rendered="true">' + content + '</div>')
}

function renderNoindexShell(template: string) {
  return template
    .replace(/<title>[^<]*<\/title>/, '<title>HeySolvely</title>')
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/, '<meta name="description" content="HeySolvely account and support pages." />')
    .replace(/<meta name="robots" content="[^"]*"\s*\/?>/, '<meta name="robots" content="noindex,follow" />')
    .replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, '')
    .replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, '')
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, '<meta property="og:title" content="HeySolvely" />')
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/, '<meta property="og:description" content="HeySolvely account and support pages." />')
}

export function seoPagesPrerender(macDownloadUrl?: string): Plugin {
  const documents = getDocuments(macDownloadUrl)
  let root = process.cwd()
  return {
    name: 'solvely-seo-pages',
    configResolved(config) {
      root = config.root
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path = new URL(req.url ?? '/', 'http://localhost').pathname.replace(/\/+$/, '')
        if (path === '' && (req.method === 'GET' || req.method === 'HEAD')) {
          try {
            const template = await readFile(resolve(server.config.root, 'index.html'), 'utf8')
            const home = await server.ssrLoadModule('/src/entry-home-server.tsx') as {
              renderHomePage: (development: boolean) => string
            }
            const html = await server.transformIndexHtml('/index.html', renderHomeDocument(template, home.renderHomePage(true)))
            res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
            res.end(req.method === 'HEAD' ? undefined : html)
          } catch (error) {
            next(error)
          }
          return
        }
        if (path === '/features/focus-mode') {
          res.writeHead(301, { Location: '/features/undetectability' }).end()
          return
        }
        const document = documents.find(page => page.path === path)
        if (!document && (path.startsWith('/features/') || path.startsWith('/compare/'))
          && (req.method === 'GET' || req.method === 'HEAD')) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found.')
          return
        }
        if (!document || (req.method !== 'GET' && req.method !== 'HEAD')) return next()
        try {
          const template = await readFile(resolve(server.config.root, 'index.html'), 'utf8')
          const html = await server.transformIndexHtml('/index.html', renderDocument(template, document))
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
          res.end(req.method === 'HEAD' ? undefined : html)
        } catch (error) {
          next(error)
        }
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname.replace(/\/+$/, '')
        if (path === '/features/focus-mode') {
          res.writeHead(301, { Location: '/features/undetectability' }).end()
          return
        }
        if (documents.some(page => page.path === path)) req.url = path + '/index.html' + url.search
        else if (path.startsWith('/features/') || path.startsWith('/compare/')) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Page not found.')
          return
        }
        next()
      })
    },
    generateBundle: {
      order: 'post',
      async handler(_, bundle) {
        const asset = bundle['index.html']
        if (!asset || asset.type !== 'asset' || typeof asset.source !== 'string') this.error('Missing homepage HTML for SEO prerender')
        const homeTemplate = asset.source
        this.emitFile({ type: 'asset', fileName: 'app-shell.html', source: renderNoindexShell(homeTemplate) })
        for (const document of documents) {
          this.emitFile({
            type: 'asset',
            fileName: document.path.slice(1) + '/index.html',
            source: renderDocument(homeTemplate, document),
          })
        }
        const renderer = await createServer({
          root,
          configFile: false,
          mode: 'production',
          appType: 'custom',
          server: { middlewareMode: true, hmr: false, watch: null },
          optimizeDeps: { noDiscovery: true, include: [] },
        })
        try {
          const home = await renderer.ssrLoadModule('/src/entry-home-server.tsx') as {
            renderHomePage: (development: boolean) => string
          }
          asset.source = renderHomeDocument(homeTemplate, home.renderHomePage(false))
        } finally {
          await renderer.close()
        }
      },
    },
  }
}
