import { type Comparison } from '../lib/comparisons'
import { SeoNavbarClient } from './SeoNavbarClient'
import { ComparisonIndexBody, ComparisonPageBody } from './ComparisonPageBody'
import './ComparisonPage.css'

export function ComparisonIndexPage() {
  return (
    <div className="search-landing feature-detail-page">
      <SeoNavbarClient />
      <ComparisonIndexBody />
    </div>
  )
}

export function ComparisonPage({ comparison }: { comparison: Comparison }) {
  return (
    <div className="search-landing feature-detail-page">
      <SeoNavbarClient />
      <ComparisonPageBody comparison={comparison} />
    </div>
  )
}
