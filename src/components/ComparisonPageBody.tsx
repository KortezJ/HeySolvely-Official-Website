import { comparisons, type Comparison } from '../lib/comparisons.ts'
import { comparisonGuides } from '../lib/comparisonGuides.ts'
import { SeoFaq, SeoFooter, SeoRelated } from './SeoPageLayout.tsx'
import { SeoArticleLayout, SeoEditorialCover } from './SeoArticleLayout.tsx'

export function ComparisonIndexBody() {
  return (
    <>
      <main id="main" className="seo-collection-page">
        <header className="seo-collection-header seo-article-width">
          <nav className="seo-article-tags" aria-label="Breadcrumb"><a href="/">Home</a><span aria-current="page">Comparisons</span></nav>
          <h1>Compare AI study tools</h1>
          <p>Explore how HeySolvely compares with other study tools, from screen-based explanations to flashcards and practice.</p>
        </header>
        <section className="seo-article-width seo-collection-list" id="comparisons">
          <h2>Study tool comparisons</h2>
          <div className="seo-collection-grid">
            {comparisons.map(comparison => (
              <a className="seo-collection-card" key={comparison.slug} href={'/compare/' + comparison.slug}>
                <SeoEditorialCover cover={{ kind: 'comparison', competitor: comparison.competitor }} compact />
                <div><span>Comparison guide</span><h3>HeySolvely vs {comparison.competitor} <i aria-hidden="true">→</i></h3>
                  <p>{comparison.competitorBestFor}</p></div>
              </a>
            ))}
          </div>
        </section>
      </main>
      <SeoFooter />
    </>
  )
}

export function ComparisonPageBody({ comparison }: { comparison: Comparison }) {
  const guide = comparisonGuides[comparison.slug]
  return (
    <>
      <SeoArticleLayout label={'HeySolvely vs ' + comparison.competitor}
        title={'HeySolvely vs ' + comparison.competitor} description={comparison.intro}
        parent={{ label: 'Comparisons', href: '/compare' }}
        cover={{ kind: 'comparison', competitor: comparison.competitor }}
        sections={[
            { id: 'workflow-comparison', label: 'At a glance' },
            { id: 'who-its-for', label: 'Who it’s for' },
            ...(guide ? [{ id: 'example-workflow', label: 'Example' }] : []),
            { id: 'strengths', label: 'Strengths' },
            { id: 'questions', label: 'Questions' },
            { id: 'related', label: 'Related pages' },
          ]}>
          <section className="seo-section" id="workflow-comparison">
            <h2>At a glance</h2>
            <div className="seo-table-wrap" role="region" aria-label="Workflow comparison" tabIndex={0}>
              <table className="seo-table">
                <thead><tr>
                  <th scope="col">Feature</th>
                  <th scope="col">HeySolvely</th>
                  <th scope="col">{comparison.competitor}</th>
                </tr></thead>
                <tbody>
                  {comparison.rows.map(row => (
                    <tr key={row.feature}>
                      <th scope="row">{row.feature}</th>
                      <td>{row.heysolvely}</td>
                      <td>{row.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="seo-source">Features can change. Check the <a href={comparison.sourceUrl}>{comparison.sourceLabel}</a> for current details.</p>
          </section>

          <section className="seo-section" id="who-its-for">
            <h2>Who each tool is for</h2>
            <div className="seo-fit-grid">
              <article>
                <h3>HeySolvely</h3>
                <p>{comparison.heysolvelyBestFor}</p>
              </article>
              <article>
                <h3>{comparison.competitor}</h3>
                <p>{comparison.competitorBestFor}</p>
              </article>
            </div>
          </section>

          {guide && <section className="seo-section" id="example-workflow">
            <p className="seo-kicker">Illustrative workflow</p>
            <h2>How the tools approach the same task</h2>
            <p className="seo-section-lede">{guide.task}</p>
            <div className="seo-example-grid">
              <article><h3>With HeySolvely</h3><p>{guide.heysolvely}</p></article>
              <article><h3>With {comparison.competitor}</h3><p>{guide.alternative}</p></article>
            </div>
            <aside className="seo-note"><strong>How to choose</strong><p>{guide.decision}</p></aside>
          </section>}

          <section className="seo-section" id="strengths">
            <h2>Strengths of each approach</h2>
            <div className="seo-example-grid">
              <article>
                <h3>HeySolvely</h3>
                <ul className="seo-comparison-list">{comparison.differences.map(item => <li key={item}>{item}</li>)}</ul>
              </article>
              <article>
                <h3>{comparison.competitor}</h3>
                <ul className="seo-comparison-list">{comparison.competitorStrengths.map(item => <li key={item}>{item}</li>)}</ul>
              </article>
            </div>
          </section>

          <div id="questions" className="seo-anchor">
            <SeoFaq faqs={comparison.faqs} title={'HeySolvely vs ' + comparison.competitor + ' FAQ'} />
          </div>
          <div id="related" className="seo-anchor"><SeoRelated links={[
            { href: '/compare', label: 'All comparisons' },
            { href: '/features/step-by-step', label: 'Step-by-step explanations' },
            { href: '/features/lecture-transcription', label: 'Lecture transcription' },
          ]} /></div>
      </SeoArticleLayout>
      <SeoFooter />
    </>
  )
}
