import { lazy, Suspense, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { HomeSeoFallback } from './components/HomeSeoFallback'
import { PricingPageBody } from './components/PricingPageBody'
import { SeoNavbar } from './components/SeoNavbar'
import { ReferralPage } from './components/ReferralPage'
import { DownloadPage } from './DownloadPage'
import { DesktopAuthPage } from './DesktopAuthPage'
import { LegacyDesktopAuthPage } from './LegacyDesktopAuthPage'
import { OnboardingPage } from './OnboardingPage'
import { ComparisonIndexPage, ComparisonPage } from './components/ComparisonPage'
import { FeatureDetailPage } from './components/FeatureDetailPage'
import { featurePagePath, getFeaturePageByPath } from './lib/featurePages'
import { LegalPage, getLegalPage } from './components/LegalPage'
import { getComparison } from './lib/comparisons'
import { publicPageSeo } from './lib/publicPages'
import { homeSchema } from './lib/homeSchema'
import { applySeoMetadata, SITE_URL, type SeoConfig } from './lib/seo'
import { RefundRequestPage } from './components/RefundRequestPage'
import { UsageReviewPage } from './components/UsageReviewPage'
import { NotFoundPage } from './components/NotFoundPage'
import './components/SearchLanding.css'

const Hero = lazy(() => import('./Hero').then(module => ({ default: module.Hero })))

const pricingDescription = publicPageSeo.pricing.description
const comparisonIndexDescription = publicPageSeo.compare.description
const downloadDescription = publicPageSeo.download.description

const seoByPath: Record<string, SeoConfig> = {
  '/': {
    title: publicPageSeo.home.title,
    description: 'Solvely is an on-screen AI tutor for homework help, step-by-step explanations, guidance with notes and code, and lecture transcription.',
    path: '/',
    structuredData: homeSchema,
  },
  '/pricing': {
    title: publicPageSeo.pricing.title,
    description: pricingDescription,
    path: '/pricing',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/pricing#webpage`,
      name: publicPageSeo.pricing.title,
      url: `${SITE_URL}/pricing`,
      description: pricingDescription,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#software` },
    },
  },
  '/download': {
    title: publicPageSeo.download.title,
    description: downloadDescription,
    path: '/download',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/download#webpage`,
      name: publicPageSeo.download.title,
      url: `${SITE_URL}/download`,
      description: downloadDescription,
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
  },
  '/desktop-auth': {
    title: 'Sign In to Solvely Desktop',
    description: 'Sign in to connect your Solvely account with the desktop study assistant.',
    path: '/desktop-auth',
    robots: 'noindex,nofollow',
  },
  '/onboarding': {
    title: 'Set Up Your Solvely Study Assistant',
    description: 'Personalize your Solvely study assistant experience.',
    path: '/onboarding',
    robots: 'noindex,nofollow',
  },
  '/refund-request': {
    title: 'Request a Refund Review | HeySolvely',
    description: 'Send a refund request to HeySolvely support for manual review.',
    path: '/refund-request',
    robots: 'noindex,nofollow',
  },
  '/refer': {
    title: 'Referral Program Preview | HeySolvely',
    description: 'Preview the HeySolvely referral program.',
    path: '/refer',
    robots: 'noindex,follow',
  },
  '/support/usage': {
    title: 'Usage and Refund Review | HeySolvely',
    description: 'Internal account usage and refund review.',
    path: '/support/usage',
    robots: 'noindex,nofollow',
  },
  '/blog': {
    title: 'Solvely Study Guides and Homework Help',
    description: 'Study guides, practical homework help, and learning strategies from Solvely.',
    path: '/blog',
    robots: 'noindex,follow',
  },
}

function getSeoConfig(path: string): SeoConfig {
  const legal = getLegalPage(path)
  if (legal) return { title: `${legal.title} | Solvely`, description: legal.summary, path, robots: 'noindex,follow' }

  const directConfig = seoByPath[path]
  if (directConfig) return directConfig

  if (path === '/compare') {
    return {
      title: publicPageSeo.compare.title,
      description: comparisonIndexDescription,
      path: '/compare',
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/compare#collection`,
        name: 'HeySolvely AI Study Tool Comparisons',
        url: `${SITE_URL}/compare`,
        description: comparisonIndexDescription,
      },
    }
  }

  const comparison = path.startsWith('/compare/')
    ? getComparison(path.slice('/compare/'.length))
    : undefined
  if (comparison) {
    return {
      title: comparison.seoTitle,
      description: comparison.seoDescription,
      path,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE_URL}${path}#webpage`,
        name: comparison.seoTitle,
        url: `${SITE_URL}${path}`,
        description: comparison.seoDescription,
        about: { '@id': `${SITE_URL}/#software` },
      },
    }
  }

  const feature = getFeaturePageByPath(path)
  if (feature) {
    const featurePath = featurePagePath(feature)
    return {
      title: feature.seoTitle,
      description: feature.seoDescription,
      path: featurePath,
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': `${SITE_URL}${featurePath}#webpage`,
        name: feature.seoTitle,
        url: `${SITE_URL}${featurePath}`,
        description: feature.seoDescription,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#software` },
      },
    }
  }

  return { title: 'Page not found | HeySolvely', description: 'This page could not be found.', path, robots: 'noindex,follow' }
}

function App() {
  const { pathname, search } = useLocation()
  const path = pathname.replace(/\/+$/, '') || '/'
  const legal = getLegalPage(path)

  useEffect(() => {
    applySeoMetadata(getSeoConfig(path))
  }, [path])

  const onboardingPreviewRoute = import.meta.env.DEV
    && pathname === '/onboarding'
    && new URLSearchParams(search).get('test') === '1'
  let page = path === '/' ? <Hero /> : <NotFoundPage />
  if (onboardingPreviewRoute) page = <Hero />
  else if (path === '/refer') page = <ReferralPage />
  else if (path === '/refund-request') page = <RefundRequestPage />
  else if (path === '/support/usage') page = <UsageReviewPage />
  else if (path === '/download') page = <DownloadPage />
  else if (legal) page = <LegalPage policy={legal} />
  else if (path === '/compare') page = <ComparisonIndexPage />
  else if (path.startsWith('/compare/')) {
    const comparison = getComparison(path.slice('/compare/'.length))
    page = comparison ? <ComparisonPage comparison={comparison} /> : <NotFoundPage />
  }
  else if (getFeaturePageByPath(path) || path.startsWith('/features/')) {
    const feature = getFeaturePageByPath(path)
    page = feature ? <FeatureDetailPage feature={feature} /> : <NotFoundPage />
  }
  // Retain the existing handoff until the signed desktop update is available.
  else if (pathname === '/desktop-auth') page = new URLSearchParams(search).has('code_challenge')
    ? <DesktopAuthPage />
    : <LegacyDesktopAuthPage />
  else if (['/onboarding', '/onboarding/'].includes(pathname)) page = <OnboardingPage />
  else if (['/pricing', '/pricing/'].includes(pathname)) page = <Hero showPricing />
  else if (['/blog', '/blog/'].includes(pathname)) {
    page = (
      <main className="blog-page">
        <a href="/">Back to HeySolvely</a>
        <h1>Blog</h1>
        <p>Posts will appear here.</p>
      </main>
    )
  }

  const fallback = path === '/pricing'
    ? <div className="search-landing feature-detail-page"><SeoNavbar currentPath="/pricing" /><PricingPageBody /></div>
    : <HomeSeoFallback />

  return <Suspense fallback={fallback}>{page}</Suspense>
}

export default App
