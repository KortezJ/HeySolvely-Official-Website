import { getFeaturePageByPath } from './featurePages.ts'
import { comparisons } from './comparisons.ts'
import { SITE_URL } from './siteUrl.ts'

type Breadcrumb = { label: string; href: string }

export function seoBreadcrumbs(path: string): Breadcrumb[] {
  const home = { label: 'Home', href: '/' }
  const feature = getFeaturePageByPath(path)
  if (feature) return [home, { label: feature.eyebrow, href: path }]
  if (path === '/compare') return [home, { label: 'Compare', href: path }]
  const comparison = comparisons.find(page => path === '/compare/' + page.slug)
  if (comparison) return [home, { label: 'Compare', href: '/compare' }, { label: 'HeySolvely vs ' + comparison.competitor, href: path }]
  if (path === '/pricing') return [home, { label: 'Pricing', href: path }]
  if (path === '/download') return [home, { label: 'Download', href: path }]
  return []
}

export function withSeoBreadcrumbs(schema: unknown, path: string): unknown {
  const crumbs = seoBreadcrumbs(path)
  if (!crumbs.length || !schema || typeof schema !== 'object' || Array.isArray(schema)) return schema
  const { '@context': _context, ...page } = schema as Record<string, unknown>
  const url = SITE_URL + path
  const breadcrumbId = url + '#breadcrumbs'
  return {
    '@context': 'https://schema.org',
    '@graph': [
      { ...page, breadcrumb: { '@id': breadcrumbId } },
      {
        '@type': 'BreadcrumbList',
        '@id': breadcrumbId,
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.label,
          item: SITE_URL + (crumb.href === '/' ? '/' : crumb.href),
        })),
      },
    ],
  }
}
