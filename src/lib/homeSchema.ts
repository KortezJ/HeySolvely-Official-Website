import { SITE_URL } from './siteUrl.ts'
import { publicPageSeo } from './publicPages.ts'

export const homeSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': SITE_URL + '/#organization',
      name: 'HeySolvely',
      url: SITE_URL,
    },
    {
      '@type': 'WebSite',
      '@id': SITE_URL + '/#website',
      name: 'HeySolvely',
      url: SITE_URL,
      publisher: { '@id': SITE_URL + '/#organization' },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': SITE_URL + '/#software',
      name: 'HeySolvely',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Windows, macOS',
      description: publicPageSeo.home.description,
      url: SITE_URL,
      publisher: { '@id': SITE_URL + '/#organization' },
    },
  ],
}
