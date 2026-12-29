import { SITE_URL } from './siteUrl'
import { withSeoBreadcrumbs } from './seoStructuredData.ts'
export { SITE_URL }

export interface SeoConfig {
  title: string
  description: string
  path: string
  robots?: string
  structuredData?: unknown
}

function setMeta(attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, key)
    document.head.appendChild(element)
  }
  element.content = content
}

function setCanonical(url: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.rel = 'canonical'
    document.head.appendChild(element)
  }
  element.href = url
}

export function applySeoMetadata({ title, description, path, robots = 'index,follow', structuredData }: SeoConfig) {
  const url = `${SITE_URL}${path === '/' ? '/' : path}`

  document.title = title
  setMeta('name', 'description', description)
  setMeta('name', 'robots', robots)
  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:site_name', 'HeySolvely')
  setMeta('property', 'og:type', 'website')
  setMeta('name', 'twitter:card', 'summary')
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setCanonical(url)

  const existingStructuredData = document.head.querySelector<HTMLScriptElement>('#page-structured-data')
  if (structuredData) {
    const script = existingStructuredData ?? document.createElement('script')
    script.id = 'page-structured-data'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify(withSeoBreadcrumbs(structuredData, path))
    if (!existingStructuredData) document.head.appendChild(script)
  } else {
    existingStructuredData?.remove()
  }
}
