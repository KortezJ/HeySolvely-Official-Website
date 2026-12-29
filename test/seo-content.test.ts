import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { featurePagePath, featurePages, getFeaturePageByPath } from '../src/lib/featurePages.ts'
import { comparisons } from '../src/lib/comparisons.ts'

const sitemap = readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
const vercel = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as {
  rewrites: Array<{ source: string; destination: string }>
  redirects: Array<{ source: string; destination: string }>
}

test('feature pages have distinct search metadata and useful sections', () => {
  assert.equal(new Set(featurePages.map(page => page.slug)).size, featurePages.length)
  assert.equal(new Set(featurePages.map(featurePagePath)).size, featurePages.length)
  assert.equal(new Set(featurePages.map(page => page.seoTitle)).size, featurePages.length)
  assert.equal(new Set(featurePages.map(page => page.seoDescription)).size, featurePages.length)
  for (const page of featurePages) {
    assert.ok(page.steps.length >= 3, page.slug)
    assert.ok(page.examples.length >= 2, page.slug)
    assert.ok(page.examples.every(example => example.prompt.trim().length > 0), page.slug)
    assert.equal(getFeaturePageByPath(featurePagePath(page)), page)
    assert.ok(page.faqs.length >= 3, page.slug)
    assert.ok(page.related.every(slug => slug !== page.slug && featurePages.some(item => item.slug === slug)), page.slug)
  }
})

test('published feature and comparison routes have sitemap entries and static rewrites', () => {
  const paths = [
    ...featurePages.map(featurePagePath),
    '/compare',
    ...comparisons.map(page => '/compare/' + page.slug),
  ]
  for (const path of paths) {
    assert.ok(sitemap.includes('<loc>https://www.heysolvely.com' + path + '</loc>'), path)
    assert.ok(vercel.rewrites.some(rule => rule.source === path && rule.destination === path + '/index.html'), path)
  }
  assert.ok(vercel.redirects.some(rule => rule.source === '/features/focus-mode' && rule.destination === '/features/undetectability'))
})

test('screen tutor links to the math and coding tutor pages', () => {
  const screen = getFeaturePageByPath('/features/instant-capture')!
  for (const path of ['/ai-math-tutor', '/ai-coding-tutor']) {
    const page = getFeaturePageByPath(path)
    assert.ok(page, path)
    assert.ok(screen.related.includes(page.slug), path)
  }
  assert.equal(getFeaturePageByPath('/features/focus-mode')?.slug, 'undetectability')
  assert.equal(getFeaturePageByPath('/features/not-a-page'), undefined)
})

import { featureGuides } from '../src/lib/featureGuides.ts'
import { comparisonGuides } from '../src/lib/comparisonGuides.ts'
import { publicPageSeo } from '../src/lib/publicPages.ts'

test('every feature and comparison has a specific worked guide', () => {
  assert.deepEqual(Object.keys(featureGuides).sort(), featurePages.map(page => page.slug).sort())
  assert.deepEqual(Object.keys(comparisonGuides).sort(), comparisons.map(page => page.slug).sort())
  for (const page of featurePages) {
    const guide = featureGuides[page.slug]
    assert.ok(guide.situation && guide.check && guide.steps.length >= 3, page.slug)
    assert.equal(new Set(guide.steps.map(step => step.title)).size, guide.steps.length, page.slug)
  }
  for (const page of comparisons) {
    const guide = comparisonGuides[page.slug]
    assert.ok(guide.task && guide.heysolvely && guide.alternative && guide.decision, page.slug)
  }
})

test('pricing and download have unique metadata and static routes', () => {
  const titles = new Set([...featurePages.map(page => page.seoTitle), ...comparisons.map(page => page.seoTitle)])
  for (const [path, seo] of [['/pricing', publicPageSeo.pricing], ['/download', publicPageSeo.download]] as const) {
    assert.ok(!titles.has(seo.title), path)
    titles.add(seo.title)
    assert.ok(seo.description.length > 50, path)
    assert.ok(sitemap.includes('<loc>https://www.heysolvely.com' + path + '</loc>'), path)
    assert.ok(vercel.rewrites.some(rule => rule.source === path && rule.destination === path + '/index.html'), path)
  }
})

import { seoBreadcrumbs, withSeoBreadcrumbs } from '../src/lib/seoStructuredData.ts'

test('breadcrumbs match public page hierarchy and leave private pages alone', () => {
  for (const page of featurePages) {
    const path = featurePagePath(page)
    assert.equal(seoBreadcrumbs(path).at(-1)?.href, path)
  }
  for (const page of comparisons) {
    const path = '/compare/' + page.slug
    assert.deepEqual(seoBreadcrumbs(path).map(crumb => crumb.href), ['/', '/compare', path])
  }
  assert.deepEqual(seoBreadcrumbs('/desktop-auth'), [])
  const schema = { '@context': 'https://schema.org', '@type': 'WebPage' }
  assert.equal(withSeoBreadcrumbs(schema, '/desktop-auth'), schema)
  assert.ok(JSON.stringify(withSeoBreadcrumbs(schema, '/pricing')).includes('BreadcrumbList'))
})

test('non-indexable application routes use the noindex shell', () => {
  for (const path of ['/desktop-auth', '/onboarding', '/refund-request', '/support/usage', '/blog', '/refer', '/terms', '/privacy', '/billing-policy', '/security']) {
    assert.ok(vercel.rewrites.some(rule => rule.source === path && rule.destination === '/app-shell.html'), path)
  }
  assert.ok(!vercel.rewrites.some(rule => rule.source.startsWith('/:path(')))
})
