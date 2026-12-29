import { featurePagePath, featurePages, type FeaturePageContent } from '../lib/featurePages.ts'
import { featureGuides } from '../lib/featureGuides.ts'
import { SeoFaq, SeoFooter, SeoRelated } from './SeoPageLayout.tsx'
import { SeoArticleLayout } from './SeoArticleLayout.tsx'

export function FeaturePageBody({ feature }: { feature: FeaturePageContent }) {
  const guide = featureGuides[feature.slug]
  const related = feature.related.flatMap(slug => {
    const page = featurePages.find(item => item.slug === slug)
    return page ? [{ href: featurePagePath(page), label: page.eyebrow }] : []
  })

  return (
    <>
      <SeoArticleLayout label={feature.eyebrow} title={feature.title} description={feature.description}
        cover={{ kind: 'feature', slug: feature.slug, label: feature.visualLabel, value: feature.visualValue,
          secondary: feature.visualSecondary, format: feature.visualFormat }}
        sections={[
            { id: 'overview', label: 'Overview' },
            { id: 'how-it-works', label: 'How it works' },
            ...(guide ? [{ id: 'worked-example', label: 'Worked example' }] : []),
            { id: 'examples', label: 'More examples' },
            { id: 'limitations', label: 'What to know' },
            { id: 'questions', label: 'Questions' },
            { id: 'related', label: 'Related pages' },
          ]}>
          <section className="seo-section seo-intro" id="overview">
            <div>
              <h2>{feature.detailHeading}</h2>
            </div>
            <div>
              <p>{feature.detail}</p>
              <ul>{feature.highlights.map(item => <li key={item}>{item}</li>)}</ul>
            </div>
          </section>

          <section className="seo-section" id="how-it-works">
            <h2>How it works</h2>
            <ol className="seo-steps">
              {feature.steps.map(step => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          {guide && <section className="seo-section seo-worked" id="worked-example">
            <p className="seo-kicker">Illustrative walkthrough</p>
            <h2>{guide.heading}</h2>
            <p className="seo-section-lede">{guide.situation}</p>
            <ol className="seo-worked-steps">
              {guide.steps.map(step => <li key={step.title}>
                <h3>{step.title}</h3><p>{step.detail}</p>
              </li>)}
            </ol>
          </section>}

          <section className="seo-section" id="examples">
            <h2>More ways to use it</h2>
            <div className="seo-example-grid">
              {feature.examples.map(example => (
                <article key={example.title}>
                  <h3>{example.title}</h3>
                  <p>{example.description}</p>
                  <div className="seo-example-tip"><span>Try this</span><p>{example.prompt}</p></div>
                </article>
              ))}
            </div>
          </section>

          {guide && <section className="seo-section seo-limitations" id="limitations">
            <h2>What to know before you use it</h2>
            <aside className="seo-note"><strong>What to check</strong><p>{guide.check}</p></aside>
          </section>}
          <div id="questions" className="seo-anchor"><SeoFaq faqs={feature.faqs} /></div>
          <div id="related" className="seo-anchor"><SeoRelated links={related} /></div>
          <section className="seo-feature-cta">
            <div><h2>Try HeySolvely on your desktop</h2><p>See the available downloads and setup steps for Mac and Windows.</p></div>
            <a className="search-landing-action" href="/download">Get HeySolvely <span aria-hidden="true">→</span></a>
          </section>
      </SeoArticleLayout>
      <SeoFooter />
    </>
  )
}
