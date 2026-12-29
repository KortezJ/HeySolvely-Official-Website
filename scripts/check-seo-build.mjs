import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { featurePagePath, featurePages } from '../src/lib/featurePages.ts'
import { comparisons } from '../src/lib/comparisons.ts'
import { billingPlans } from '../src/lib/billingPlans.ts'

const paths = [
  ...featurePages.map(featurePagePath),
  '/compare',
  ...comparisons.map(page => '/compare/' + page.slug),
  '/pricing',
  '/download',
]
const sitemap = readFileSync('public/sitemap.xml', 'utf8')
const vercel = JSON.parse(readFileSync('vercel.json', 'utf8'))
const titles = new Set()
const descriptions = new Set()
for (const path of paths) {
  const html = readFileSync('dist' + path + '/index.html', 'utf8')
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
  const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1]
  assert.ok(title && description, 'Missing metadata on ' + path)
  assert.ok(html.includes('<link rel="canonical" href="https://www.heysolvely.com' + path + '"'), 'Wrong canonical on ' + path)
  assert.equal((html.match(/<h1(?:\s|>)/g) ?? []).length, 1, 'Expected one H1 on ' + path)
  assert.ok(html.includes('application/ld+json'), 'Missing structured data on ' + path)
  assert.match(html, /<main(?:\s|>)/, 'Missing readable main content on ' + path)
  assert.ok(html.includes('<header class="seo-nav">'), 'Missing shared navigation on ' + path)
  assert.ok(html.includes('href="#main"'), 'Missing skip link on ' + path)
  assert.ok(sitemap.includes('<loc>https://www.heysolvely.com' + path + '</loc>'), 'Missing sitemap entry on ' + path)
  assert.ok(vercel.rewrites.some(rule => rule.source === path && rule.destination === path + '/index.html'), 'Missing static rewrite on ' + path)
  if (path !== '/compare') assert.ok(html.includes('<details>'), 'Missing FAQ on ' + path)
  if (featurePages.some(page => featurePagePath(page) === path)) {
    assert.ok(html.includes('id="worked-example"'), 'Missing walkthrough on ' + path)
    assert.ok(html.includes('id="limitations"'), 'Missing limitations on ' + path)
    assert.ok(html.includes('class="seo-editorial-cover"'), 'Missing editorial cover on ' + path)
    assert.ok(html.includes('aria-label="Table of contents"'), 'Missing article navigation on ' + path)
  }
  if (path.startsWith('/compare/')) {
    assert.ok(html.includes('id="example-workflow"'), 'Missing workflow on ' + path)
    assert.ok(html.includes('class="seo-editorial-cover"'), 'Missing comparison cover on ' + path)
    assert.ok(html.includes('aria-label="Table of contents"'), 'Missing comparison navigation on ' + path)
    assert.ok(html.includes('id="workflow-comparison"'), 'Missing comparison table on ' + path)
  }
  if (html.includes('data-article-contents')) {
    for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
      assert.ok(html.includes('id="' + anchor + '"'), 'Broken article anchor #' + anchor + ' on ' + path)
    }
  }
  if (path === '/pricing') {
    for (const plan of Object.values(billingPlans)) {
      assert.ok(html.includes(plan.name), 'Missing plan ' + plan.name)
      assert.ok(html.includes((plan.price / 100).toFixed(2)), 'Missing price ' + plan.name)
    }
  }
  if (path === '/download') {
    assert.ok(html.includes('id="download-windows"') && html.includes('id="download-mac"'), 'Missing download instructions')
  }
  titles.add(title)
  descriptions.add(description)
}
assert.equal(titles.size, paths.length, 'Duplicate titles')
assert.equal(descriptions.size, paths.length, 'Duplicate descriptions')
console.log('Verified ' + paths.length + ' crawlable SEO pages.')

const prep = readFileSync('dist/test-prep/index.html', 'utf8')
assert.ok(prep.includes('<header class="seo-nav">'), 'Missing shared navigation on test prep')
const shell = readFileSync('dist/app-shell.html', 'utf8')
assert.ok(shell.includes('<meta name="robots" content="noindex,follow"'), 'Missing noindex on app shell')
assert.ok(!shell.includes('rel="canonical"'), 'App shell must not claim the homepage canonical')
for (const path of paths) {
  const html = readFileSync('dist' + path + '/index.html', 'utf8')
  assert.ok(html.includes('"BreadcrumbList"'), 'Missing breadcrumb schema on ' + path)
}
const home = readFileSync('dist/index.html', 'utf8')
assert.match(home, /<main(?:\s|>)/, 'Missing crawlable home content')
assert.ok(home.includes('href="/features/reference-files"'), 'Missing home feature links')
assert.ok(home.includes('<link rel="canonical" href="https://www.heysolvely.com/"'), 'Wrong home canonical')
for (const slug of ['sat', 'act', 'psat-nmsqt', 'ap-calculus-ab', 'ap-statistics', 'gre', 'teas']) {
  const html = readFileSync('dist/test-prep/' + slug + '/index.html', 'utf8')
  assert.ok(html.includes('<link rel="canonical" href="https://www.heysolvely.com/test-prep/' + slug + '"'), 'Wrong exam canonical: ' + slug)
  assert.ok(html.includes('name="description"') && html.includes('BreadcrumbList'), 'Missing exam metadata: ' + slug)
  assert.ok(html.includes('aria-label="Footer navigation"'), 'Missing exam navigation: ' + slug)
}
