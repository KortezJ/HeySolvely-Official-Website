import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { examDirectory, examGroups, prepPath, type ExamSlug } from '../../src/lib/examDirectory.ts'
import { SITE_URL } from '../../src/lib/siteUrl.ts'
import { SeoNavbar } from '../../src/components/SeoNavbar.tsx'
import { guides } from './guides.ts'

const hubTitle = 'Free test prep guides and practice questions'
const hubIntro = 'Choose your exam, try an original practice set, and check the reasoning behind each answer. Each guide includes a study plan and official resources for your next practice session.'
const guideLinks = [
  ['practice', 'Practice questions'],
  ['study-plan', 'Study plan'],
  ['resources', 'Official resources'],
]

function Library() {
  return <>
    <div className="prep-hero hub">
      <div><h1>Test prep guides</h1><p>{hubIntro}</p><a className="button" href="#exam-guides">Browse exams <span aria-hidden="true">↓</span></a></div>
      <aside className="spotlight"><span className="eyebrow">From the SAT guide</span><h2>Two hours cost $14. Five hours cost $26.</h2><p>If the hourly rate is constant, what was the fixed unlocking fee?</p><a href="/test-prep/sat#practice">Work through the problem <span aria-hidden="true">→</span></a></aside>
    </div>
    <div className="directory" id="exam-guides">
      {examGroups.map(group => <section key={group}><h2>{group}</h2><div className="exam-grid">
        {examDirectory.filter(exam => exam.group === group).map(exam => <a className="exam-card" key={exam.slug} href={prepPath(exam.slug)}>
          <h3>{exam.name} <span aria-hidden="true">↗</span></h3><p>{exam.summary}</p>
        </a>)}
      </div></section>)}
    </div>
  </>
}

function ExamGuide({ slug }: { slug: ExamSlug }) {
  const guide = guides[slug]
  const exam = examDirectory.find(item => item.slug === slug)!
  return <>
    <div className="prep-hero">
      <div><p className="eyebrow">{exam.group}</p><h1>{guide.title}</h1><p>{guide.intro}</p><a className="button" href="#practice">Try the questions <span aria-hidden="true">↓</span></a></div>
      <aside className="format-card"><h2>Exam format</h2><p>{guide.format}</p><a href={guide.sources[0][1]}>{guide.sources[0][0]} <span aria-hidden="true">↗</span></a></aside>
    </div>
    <div className="guide-layout">
      <nav className="contents" aria-label="In this guide"><strong>In this guide</strong>{guideLinks.map(([id, name]) => <a key={id} href={'#' + id}>{name}</a>)}</nav>
      <article>
        <section id="practice"><h2>{exam.name} practice questions</h2><p className="section-intro">Try each question first, then open the worked answer to check your reasoning.</p>
          {guide.problems.map((problem, index) => <section className="problem" key={problem.skill}>
            <div className="problem-heading"><span className="number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><h3>{problem.skill}</h3></div>
            {problem.passage && <blockquote>{problem.passage}</blockquote>}
            <p className="prompt" id={'prompt-' + index}>{problem.prompt}</p>
            {problem.choices && <fieldset aria-labelledby={'prompt-' + index} data-answer={problem.answer}>
              {problem.choices.map((choice, i) => <label className="choice" key={choice}><input type="radio" name={'q-' + index} value={choice}/><span className="letter" aria-hidden="true">{String.fromCharCode(65 + i)}</span><span>{choice}</span></label>)}
              <p className="feedback" role="status"></p>
            </fieldset>}
            <details className="solution"><summary>Show worked answer</summary><div><strong>{problem.answer}</strong>{problem.solution.map(step => <p key={step}>{step}</p>)}</div></details>
          </section>)}
        </section>
        <section id="study-plan"><h2>{guide.planTitle}</h2><ol className="plan">{guide.plan.map(([step, body]) => <li key={step}><h3>{step}</h3><p>{body}</p></li>)}</ol></section>
        <section id="resources"><h2>Official {exam.name} resources</h2><p>HeySolvely wrote the practice questions above. Use these official materials to continue preparing.</p><ul>{guide.sources.map(([name, url]) => <li key={url}><a href={url}>{name} <span aria-hidden="true">↗</span></a></li>)}</ul></section>
        <nav className="related" aria-label="Related exam guides"><strong>More exam guides</strong>{guide.related.map(other => <a key={other} href={prepPath(other)}>{examDirectory.find(entry => entry.slug === other)!.name} prep <span aria-hidden="true">→</span></a>)}</nav>
      </article>
    </div>
  </>
}

export function renderPrep(template: string, slug?: ExamSlug) {
  const guide = slug && guides[slug]
  const entry = examDirectory.find(exam => exam.slug === slug)
  const name = entry?.name
  const title = (guide ? guide.title : hubTitle) + ' | HeySolvely'
  const description = entry ? `${entry.name} prep with worked answers. ${entry.summary}` : hubIntro
  const url = SITE_URL + prepPath(slug)
  const crumbs = [{ name: 'Home', item: SITE_URL + '/' }, { name: 'Test Prep', item: SITE_URL + prepPath() }]
  if (name) crumbs.push({ name, item: url })
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': guide ? 'WebPage' : 'CollectionPage', '@id': url + '#page', url, name: title, description, breadcrumb: { '@id': url + '#breadcrumbs' } },
      { '@type': 'BreadcrumbList', '@id': url + '#breadcrumbs', itemListElement: crumbs.map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })) },
    ],
  }
  const head = renderToStaticMarkup(<React.Fragment>
    <title>{title}</title><meta name="description" content={description}/><link rel="canonical" href={url}/>
    <meta property="og:title" content={title}/><meta property="og:description" content={description}/><meta property="og:url" content={url}/><meta property="og:type" content="website"/><meta property="og:site_name" content="HeySolvely"/><meta name="robots" content="index,follow"/><meta name="twitter:card" content="summary"/><meta name="twitter:title" content={title}/><meta name="twitter:description" content={description}/>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}/>
  </React.Fragment>)
  const body = renderToStaticMarkup(<React.Fragment>
    <SeoNavbar currentPath={prepPath(slug)} />
    <main className="wrap" id="main">
      <nav className="breadcrumbs" aria-label="Breadcrumb">{crumbs.map((crumb, i) => i === crumbs.length - 1 ? <span key={crumb.item} aria-current="page">{crumb.name}</span> : <React.Fragment key={crumb.item}><a href={new URL(crumb.item).pathname}>{crumb.name}</a><span aria-hidden="true">/</span></React.Fragment>)}</nav>
      {slug ? <ExamGuide slug={slug}/> : <Library/>}
    </main>
    <footer className="wrap">
      <a className="brand" href="/">HeySolvely</a>
      <nav className="prep-footer-links" aria-label="Footer navigation">
        <a href="/test-prep">All exam guides</a>
        <a href="/features/step-by-step">Step-by-step help</a>
        <a href="/features/lecture-transcription">Lecture transcription</a>
        <a href="/pricing">Pricing</a>
      </nav>
    </footer>
  </React.Fragment>)
  return template.replace('<!--prep-head-->', () => head).replace('<!--prep-body-->', () => body)
}
