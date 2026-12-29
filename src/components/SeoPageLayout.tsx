import type { ReactNode } from 'react'
import { BrandMark } from './BrandMark.tsx'

export function SeoPageHero({ label, title, description, children, action, actionHref, secondaryAction, parents = [] }: {
  label: string
  title: string
  description: string
  children?: ReactNode
  action: string
  actionHref: string
  secondaryAction?: { label: string; href: string } | null
  parents?: Array<{ label: string; href: string }>
}) {
  const secondary = secondaryAction === undefined ? { label: 'See pricing', href: '/pricing' } : secondaryAction
  return (
    <section className="search-landing-hero seo-hero">
      <div className={'search-landing-width seo-hero-inner' + (children ? ' seo-hero-inner--split' : '')}>
        <div className="seo-hero-copy">
          <nav className="seo-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            {parents.map(parent => <span className="seo-breadcrumb-part" key={parent.href}>
              <span aria-hidden="true">/</span><a href={parent.href}>{parent.label}</a>
            </span>)}
            <span aria-hidden="true">/</span><span aria-current="page">{label}</span>
          </nav>
          <h1 className="search-landing-title">{title}</h1>
          <p className="seo-lede">{description}</p>
          <div className="seo-actions">
            <a className="search-landing-action" href={actionHref}>{action} <span aria-hidden="true">↓</span></a>
            {secondary && <a className="search-landing-action search-landing-action--secondary" href={secondary.href}>{secondary.label}</a>}
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

export function SeoContents({ links }: { links: Array<{ id: string; label: string }> }) {
  return (
    <nav className="seo-contents" aria-label="On this page">
      <span>On this page</span>
      {links.map(link => <a key={link.id} href={'#' + link.id}>{link.label}</a>)}
    </nav>
  )
}

export function SeoFaq({ faqs, title = 'Common questions' }: {
  faqs: Array<{ question: string; answer: string }>
  title?: string
}) {
  return (
    <section className="seo-section seo-faq">
      <h2>{title}</h2>
      <div className="seo-faq-list">
        {faqs.map(({ question, answer }) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function SeoRelated({ links }: { links: Array<{ href: string; label: string }> }) {
  return (
    <section className="seo-section seo-related">
      <h2>Explore related pages</h2>
      <nav aria-label="Related pages">
        {links.map(({ href, label }) => <a key={href} href={href}>{label} <span aria-hidden="true">→</span></a>)}
      </nav>
    </section>
  )
}

export function SeoFooter() {
  return (
    <footer className="search-landing-width search-landing-footer">
      <a href="/" className="feature-detail-footer-brand"><BrandMark />HeySolvely</a>
      <nav aria-label="Footer navigation">
        <a href="/features/instant-capture">Quick Assist</a>
        <a href="/ai-math-tutor">AI math tutor</a>
        <a href="/ai-coding-tutor">AI coding tutor</a>
        <a href="/features/lecture-transcription">Lecture transcription</a>
        <a href="/compare">Compare tools</a>
        <a href="/pricing">Pricing</a>
        <a href="/download">Download</a>
        <a href="/test-prep">Test prep</a>
      </nav>
    </footer>
  )
}
