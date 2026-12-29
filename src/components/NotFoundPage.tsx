import { SeoNavbarClient } from './SeoNavbarClient'
import { SeoFooter, SeoPageHero } from './SeoPageLayout'

export function NotFoundPage() {
  return (
    <div className="search-landing feature-detail-page">
      <SeoNavbarClient />
      <main id="main">
        <SeoPageHero label="Page not found" title="We couldn’t find that page"
          description="The link may have changed. Browse the study tool comparisons or return to HeySolvely."
          action="Browse comparisons" actionHref="/compare"
          secondaryAction={{ label: 'Go home', href: '/' }} />
      </main>
      <SeoFooter />
    </div>
  )
}
