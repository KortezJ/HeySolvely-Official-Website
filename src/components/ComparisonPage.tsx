import { comparisons, type Comparison } from '../lib/comparisons'
import './ComparisonPage.css'

function ComparisonHeader() {
  return (
    <header className="comparison-header">
      <a className="comparison-brand" href="/" aria-label="HeySolvely home">HeySolvely</a>
      <nav aria-label="Comparison navigation">
        <a href="/compare">Compare tools</a>
        <a href="/pricing">Pricing</a>
        <a href="/?auth=sign-in">Sign in</a>
      </nav>
    </header>
  )
}

function ComparisonFooter() {
  return (
    <footer className="comparison-footer">
      <a href="/">HeySolvely</a>
      <span>Study smarter with clear, step-by-step help.</span>
      <a href="/pricing">View pricing</a>
    </footer>
  )
}

export function ComparisonIndexPage() {
  return (
    <main className="comparison-page">
      <ComparisonHeader />
      <section className="comparison-index-hero">
        <p className="comparison-eyebrow">Compare AI study tools</p>
        <h1>Find the right AI study assistant for the way you learn.</h1>
        <p>See how HeySolvely compares with homework helpers, flashcard platforms, and desktop AI assistants—based on each product’s published core workflow.</p>
      </section>

      <section className="comparison-index-grid" aria-label="Study tool comparisons">
        {comparisons.map((comparison) => (
          <a className="comparison-index-card" href={`/compare/${comparison.slug}`} key={comparison.slug}>
            <span className="comparison-card-kicker">HeySolvely vs</span>
            <h2>{comparison.competitor}</h2>
            <p>{comparison.competitorBestFor}</p>
            <span className="comparison-card-link">Read the comparison <span aria-hidden="true">→</span></span>
          </a>
        ))}
      </section>
      <ComparisonFooter />
    </main>
  )
}

export function ComparisonPage({ comparison }: { comparison: Comparison }) {
  return (
    <main className="comparison-page">
      <ComparisonHeader />
      <div className="comparison-container">
        <div className="comparison-breadcrumb">
          <a href="/compare">Compare tools</a>
          <span aria-hidden="true">/</span>
          <span>HeySolvely vs {comparison.competitor}</span>
        </div>

        <section className="comparison-detail-hero">
          <p className="comparison-eyebrow">AI study tool comparison</p>
          <h1>HeySolvely vs {comparison.competitor}</h1>
          <p>{comparison.intro}</p>
          <div className="comparison-actions">
            <a className="comparison-primary-action" href="/pricing">See HeySolvely plans</a>
            <a className="comparison-secondary-action" href="/">See how HeySolvely works</a>
          </div>
        </section>

        <section className="comparison-fit-grid" aria-label="Who each tool is best for">
          <article>
            <p className="comparison-section-label">HeySolvely is best for</p>
            <h2>{comparison.heysolvelyBestFor}</h2>
          </article>
          <article>
            <p className="comparison-section-label">{comparison.competitor} is best for</p>
            <h2>{comparison.competitorBestFor}</h2>
          </article>
        </section>

        <section className="comparison-section">
          <div className="comparison-section-heading">
            <p className="comparison-section-label">Feature comparison</p>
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
            <p className="comparison-section-label">Where HeySolvely stands out</p>
            <h2>Built around the moment you get stuck.</h2>
            <ul>
              {comparison.differences.map((difference) => <li key={difference}>{difference}</li>)}
            </ul>
          </article>
          <article>
            <p className="comparison-section-label">What {comparison.competitor} does well</p>
            <h2>A different workflow can be the right workflow.</h2>
            <ul>
              {comparison.competitorStrengths.map((strength) => <li key={strength}>{strength}</li>)}
            </ul>
          </article>
        </section>

        <section className="comparison-section comparison-faq-section">
          <div className="comparison-section-heading">
            <p className="comparison-section-label">Common questions</p>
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
      <ComparisonFooter />
    </main>
  )
}
