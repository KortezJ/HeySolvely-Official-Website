import { comparisons, type Comparison } from '../lib/comparisons'
import { Navbar } from './Navbar'
import { BrandMark } from './BrandMark'
import './ComparisonPage.css'

function ComparisonHeader() {
  return (
    <Navbar session={null} onSignOut={() => undefined} onAuthClick={(mode) => window.location.assign(`/?auth=${mode}`)} />
  )
}

function ComparisonFooter() {
  return (
    <footer className="search-landing-width search-landing-footer">
      <a href="/" className="comparison-footer-brand"><BrandMark />HeySolvely</a>
      <span>Study smarter with clear, step-by-step help.</span>
      <a href="/pricing">View pricing</a>
    </footer>
  )
}

export function ComparisonIndexPage() {
  return (
    <div className="search-landing comparison-page">
      <ComparisonHeader />
      <main>
        <section className="search-landing-hero">
          <div className="search-landing-width comparison-index-hero">
            <h1 className="search-landing-title">Compare AI study tools</h1>
            <p>See how HeySolvely compares with homework helpers, flashcard platforms, and desktop AI assistants based on each product’s published core workflow.</p>
          </div>
        </section>

        <section className="search-landing-width comparison-index-grid" aria-label="Study tool comparisons">
          {comparisons.map((comparison) => (
            <a className="comparison-index-card" href={`/compare/${comparison.slug}`} key={comparison.slug}>
              <span className="comparison-card-kicker">HeySolvely vs</span>
              <h2>{comparison.competitor}</h2>
              <p>{comparison.competitorBestFor}</p>
              <span className="comparison-card-link">Read the comparison <span aria-hidden="true">→</span></span>
            </a>
          ))}
        </section>
      </main>
      <ComparisonFooter />
    </div>
  )
}

export function ComparisonPage({ comparison }: { comparison: Comparison }) {
  return (
    <div className="search-landing comparison-page">
      <ComparisonHeader />
      <main>
        <section className="search-landing-hero">
          <div className="search-landing-width comparison-detail-hero">
            <a className="comparison-breadcrumb" href="/compare"><span aria-hidden="true">←</span> All comparisons</a>
            <h1 className="search-landing-title">HeySolvely vs {comparison.competitor}</h1>
            <p>{comparison.intro}</p>
            <div className="comparison-actions">
              <a className="search-landing-action" href="#workflow-comparison">Compare features <span aria-hidden="true">↓</span></a>
              <a className="search-landing-action search-landing-action--secondary" href="/pricing">See pricing</a>
            </div>
          </div>
        </section>

        <div className="search-landing-width comparison-container">
          <section className="comparison-fit-grid" aria-label="Who each tool is best for">
            <article>
              <h2>Who HeySolvely is for</h2>
              <p>{comparison.heysolvelyBestFor}</p>
            </article>
            <article>
              <h2>Who {comparison.competitor} is for</h2>
              <p>{comparison.competitorBestFor}</p>
            </article>
          </section>

          <section className="comparison-section" id="workflow-comparison">
            <div className="comparison-section-heading">
              <h2>How the core workflows differ</h2>
            </div>
            <div className="comparison-table-wrap">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th scope="col">Feature</th>
                    <th scope="col">HeySolvely</th>
                    <th scope="col">{comparison.competitor}</th>
                  </tr>
                </thead>
                <tbody>
                  {comparison.rows.map((row) => (
                    <tr key={row.feature}>
                      <th scope="row">{row.feature}</th>
                      <td>{row.heysolvely}</td>
                      <td>{row.competitor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="comparison-footnote">Feature availability changes over time. This comparison describes the published core workflows reviewed on {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}, not every experimental feature.</p>
          </section>

          <section className="comparison-two-column comparison-section">
            <article>
              <h2>Where HeySolvely stands out</h2>
              <ul>
                {comparison.differences.map((difference) => <li key={difference}>{difference}</li>)}
              </ul>
            </article>
            <article>
              <h2>What {comparison.competitor} does well</h2>
              <ul>
                {comparison.competitorStrengths.map((strength) => <li key={strength}>{strength}</li>)}
              </ul>
            </article>
          </section>

          <section className="comparison-section comparison-faq-section">
            <div className="comparison-section-heading">
              <h2>HeySolvely vs {comparison.competitor} FAQ</h2>
            </div>
            <div className="comparison-faqs">
              {comparison.faqs.map((faq) => (
                <details key={faq.question}>
                  <summary>{faq.question}</summary>
                  <p>{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="comparison-source">
            <span>Comparison source:</span>{' '}
            <a href={comparison.sourceUrl} target="_blank" rel="noreferrer">{comparison.sourceLabel}</a>
          </section>
        </div>
      </main>
      <ComparisonFooter />
    </div>
  )
}
