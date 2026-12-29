import { featurePagePath, featurePages } from '../lib/featurePages.ts'
import { SeoNavbar } from './SeoNavbar.tsx'
import { SeoFooter } from './SeoPageLayout.tsx'

// Provides a readable home page while the interactive landing page loads or JavaScript is unavailable.
export function HomeSeoFallback() {
  return (
    <div className="search-landing feature-detail-page home-seo-fallback">
      <SeoNavbar currentPath="/" />
      <main id="main">
        <section className="search-landing-hero">
          <div className="search-landing-width seo-hero-copy">
            <h1 className="search-landing-title">#1 Invisible AI Tutor That Sees, Solves, and Explains</h1>
            <p className="seo-lede">Get on-screen study help, step-by-step explanations and lecture transcription with HeySolvely.</p>
            <div className="seo-actions">
              <a className="search-landing-action" href="/download">Download HeySolvely</a>
              <a className="search-landing-action search-landing-action--secondary" href="/pricing">See pricing</a>
            </div>
          </div>
        </section>
        <section className="search-landing-width seo-section">
          <h2>Explore study features</h2>
          <div className="seo-example-grid">
            {featurePages.map(feature => <article key={feature.slug}>
              <h3><a href={featurePagePath(feature)}>{feature.eyebrow}</a></h3>
              <p>{feature.description}</p>
            </article>)}
          </div>
        </section>
      </main>
      <SeoFooter />
    </div>
  )
}
