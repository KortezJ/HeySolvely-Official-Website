import { SeoNavbarClient } from './SeoNavbarClient'
import { FeaturePageBody } from './FeaturePageBody'
import './FeatureDetailPage.css'

import type { FeaturePageContent } from '../lib/featurePages'

export function FeatureDetailPage({ feature }: { feature: FeaturePageContent }) {
  return (
    <div className="search-landing feature-detail-page">
      <SeoNavbarClient />
      <FeaturePageBody feature={feature} />
    </div>
  )
}
