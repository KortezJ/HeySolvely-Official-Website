import type { ReactNode } from 'react'

export type ArticleSectionLink = { id: string; label: string }

type ArticleCover =
  | { kind: 'feature'; slug: string; label: string; value: string; secondary: string; format?: 'code' }
  | { kind: 'comparison'; competitor: string }

export function SeoEditorialCover({ cover, compact = false }: { cover: ArticleCover; compact?: boolean }) {
  const feature = cover.kind === 'feature' ? cover : undefined
  const competitor = cover.kind === 'comparison' ? cover.competitor : ''
  return (
    <figure className={'seo-editorial-cover' + (compact ? ' seo-editorial-cover--compact' : '')}
      aria-hidden={compact || undefined}
      data-variant={feature?.slug ?? 'comparison'}
      data-competitor={competitor ? competitor.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined}>
      <div className="seo-cover-art" aria-hidden="true">
        <div className="seo-cover-orbit" />
        <div className="seo-cover-wordmark">HeySolvely</div>
        <div className="seo-cover-window">
          <div className="seo-cover-window-bar">
            <span className="seo-cover-dots"><i /><i /><i /></span>
            <span>HeySolvely</span>
            <span className="seo-cover-window-symbol">✦</span>
          </div>
          {feature ? <div className="seo-cover-window-body">
            <span>{feature.label}</span>
            {feature.format === 'code' ? <code>{feature.value}</code> : <strong>{feature.value}</strong>}
            <small><i />{feature.secondary}</small>
          </div> : <div className="seo-cover-window-body seo-cover-versus">
            <span>Study tool comparison</span>
            <strong>HeySolvely <em>vs</em> {competitor}</strong>
            <small><i />Compare the workflows</small>
          </div>}
        </div>
        <span className="seo-cover-caption">{feature ? 'Study feature guide' : 'Study tool comparison'}</span>
      </div>
      <figcaption className="seo-visually-hidden">
        {feature ? `Illustration of ${feature.label}: ${feature.value}` : `Illustration comparing HeySolvely and ${competitor}`}
      </figcaption>
    </figure>
  )
}

function ArticleContents({ sections, mobile = false }: { sections: ArticleSectionLink[]; mobile?: boolean }) {
  return <nav className={mobile ? 'seo-article-mobile-contents' : 'seo-article-contents'}
    aria-label="Table of contents" data-article-contents>
    <span>Table of contents</span>
    <div>{sections.map((section, index) => <a key={section.id} href={'#' + section.id}
      aria-current={index === 0 ? 'location' : undefined}>{section.label}</a>)}</div>
  </nav>
}

export function SeoArticleLayout({ label, parent, title, description, cover, sections, children }: {
  label: string
  parent?: { label: string; href: string }
  title: string
  description: string
  cover: ArticleCover
  sections: ArticleSectionLink[]
  children: ReactNode
}) {
  return <main id="main" className="seo-article-page">
    <header className="seo-article-header seo-article-width">
      <nav className="seo-article-tags" aria-label="Breadcrumb">
        <a href="/">Home</a>
        {parent && <a href={parent.href}>{parent.label}</a>}
        <span aria-current="page">{label}</span>
      </nav>
      <h1>{title}</h1>
      <p>{description}</p>
      <SeoEditorialCover cover={cover} />
    </header>
    <div className="seo-article-layout seo-article-width">
      <div className="seo-article-mobile-nav"><ArticleContents sections={sections} mobile /></div>
      <article className="seo-article-body">{children}</article>
      <aside className="seo-article-sidebar" aria-label="Article resources">
        <div className="seo-article-sidebar-sticky">
          <div className="seo-article-download">
            <span>HeySolvely for desktop</span>
            <h2>Study with help on your screen</h2>
            <a href="/download">Get HeySolvely <span aria-hidden="true">→</span></a>
          </div>
          <ArticleContents sections={sections} />
        </div>
      </aside>
    </div>
  </main>
}
