import { featurePagePath, featurePages } from '../lib/featurePages.ts'
import Microsoft from '../MicrosoftIcon.tsx'
import AppleIcon from '../AppleIcon.tsx'
import { HomeDemo, HomeHeroIntro } from './HomeHeroIntro.tsx'
import { HomeNavigationPreview } from './HomeNavigationPreview.tsx'
import { SeoFooter } from './SeoPageLayout.tsx'

// Keep the first view consistent with the interactive homepage.
export function HomeSeoFallback() {
  return (
    <div className="landing-page home-seo-fallback">
      <HomeNavigationPreview />
      <main id="main">
        <section className="hero-section landing-hero">
          <HomeHeroIntro>
            <a className="download-link hero-desktop-download-link home-preview-windows" href="/download">
              <Microsoft aria-hidden="true" /><span>Get for Windows</span>
            </a>
            <a className="download-link download-link-mac hero-desktop-download-link home-preview-mac" href="/download">
              <AppleIcon /><span>Get for Mac</span>
            </a>
            <a className="download-link-mobile-trigger home-preview-mobile" href="/download?send-link=1">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor">
                <g transform="translate(3 3)"><path d="m11.544.458c-.413-.414-1.016-.562-1.573-.381L1.078,2.935C.486,3.125.077,3.627.01,4.244c-.068.618.224,1.197.761,1.511l2.784,1.63,2.74-2.74c.293-.293.768-.293,1.061,0,.293.293.293.768,0,1.061l-2.736,2.736,1.626,2.789c.283.486.784.771,1.334.771.058,0,.116-.003.175-.01.618-.067,1.12-.476,1.311-1.068l2.858-8.894c.179-.557.033-1.159-.38-1.572Z" /></g>
              </svg>
              <span>Send download link</span>
            </a>
          </HomeHeroIntro>
          <HomeDemo />
        </section>
        <section id="features" className="search-landing-width seo-section">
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
