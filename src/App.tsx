import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Hero } from './Hero'
import { ReferralPage } from './components/ReferralPage'
import { DownloadPage } from './DownloadPage'
import { DesktopAuthPage } from './DesktopAuthPage'
import { LegacyDesktopAuthPage } from './LegacyDesktopAuthPage'
import { OnboardingPage } from './OnboardingPage'
import { ComparisonIndexPage, ComparisonPage } from './components/ComparisonPage'
import { FeatureDetailPage, getFeaturePage } from './components/FeatureDetailPage'
import { LegalPage, getLegalPage } from './components/LegalPage'
import { getComparison } from './lib/comparisons'
import { applySeoMetadata, SITE_URL, type SeoConfig } from './lib/seo'
import { RefundRequestPage } from './components/RefundRequestPage'
import { UsageReviewPage } from './components/UsageReviewPage'
import './components/SearchLanding.css'

const pricingDescription = 'Choose your Solvely plan for homework help, step-by-step explanations, on-screen guidance for notes and code, and real-time lecture transcription.'
const comparisonIndexDescription = 'Compare HeySolvely with leading homework helpers and study apps for screen-aware help, step-by-step explanations, lecture support, and study workflows.'
const downloadDescription = 'Download HeySolvely for Windows or Mac with step-by-step installation, first-launch, and permission instructions.'

const seoByPath: Record<string, SeoConfig> = {
  '/': {
    title: 'Solvely | On-Screen AI Tutor for Homework Help',
    description: 'Solvely is an on-screen AI tutor for homework help, step-by-step explanations, guidance with notes and code, and lecture transcription.',
    path: '/',
    structuredData: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${SITE_URL}/#organization`,
          name: 'Solvely',
          url: SITE_URL,
        },
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          name: 'Solvely',
          url: SITE_URL,
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
        {
          '@type': 'SoftwareApplication',
          '@id': `${SITE_URL}/#software`,
          name: 'Solvely',
          applicationCategory: 'EducationalApplication',
          operatingSystem: 'Windows, macOS',
          description: 'An on-screen AI tutor that helps with homework, explains material on screen, and supports real-time lecture transcription.',
          url: SITE_URL,
          publisher: { '@id': `${SITE_URL}/#organization` },
        },
      ],
    },
  },
  '/pricing': {
    title: 'Solvely Pricing | Choose Your Plan',
    description: pricingDescription,
    path: '/pricing',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${SITE_URL}/pricing#webpage`,
      name: 'Solvely Pricing',
      url: `${SITE_URL}/pricing`,
      description: pricingDescription,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#software` },
    },
  },
  '/download': {
    title: 'Download HeySolvely | Windows and Mac Setup',
    description: downloadDescription,
    path: '/download',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      '@id': `${SITE_URL}/download#howto`,
      name: 'How to download and install HeySolvely',
      description: downloadDescription,
      step: [
        { '@type': 'HowToStep', name: 'Choose your platform', url: `${SITE_URL}/download` },
        { '@type': 'HowToStep', name: 'Install HeySolvely', url: `${SITE_URL}/download#download-windows` },
        { '@type': 'HowToStep', name: 'Open HeySolvely and sign in', url: `${SITE_URL}/download#download-mac` },
      ],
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
      title: 'HeySolvely vs Other AI Study Tools | Comparisons',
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

  const feature = path.startsWith('/features/')
    ? getFeaturePage(path.slice('/features/'.length))
    : undefined
  if (feature) {
    const featurePath = `/features/${feature.slug}`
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

  return seoByPath['/']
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
  let page = <Hero />
  if (onboardingPreviewRoute) page = <Hero />
  else if (path === '/refer') page = <ReferralPage />
  else if (path === '/refund-request') page = <RefundRequestPage />
  else if (path === '/support/usage') page = <UsageReviewPage />
  else if (path === '/download') page = <DownloadPage />
  else if (legal) page = <LegalPage policy={legal} />
  else if (path === '/compare') page = <ComparisonIndexPage />
  else if (path.startsWith('/compare/')) {
    const comparison = getComparison(path.slice('/compare/'.length))
    page = comparison ? <ComparisonPage comparison={comparison} /> : <ComparisonIndexPage />
  }
  else if (path.startsWith('/features/')) {
    const feature = getFeaturePage(path.slice('/features/'.length))
    page = feature ? <FeatureDetailPage feature={feature} /> : <Hero />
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

  return (
    <>
      {page}
    </>
  )
}

export default App
