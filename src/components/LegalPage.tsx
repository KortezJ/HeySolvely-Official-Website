import type { ReactNode } from 'react'
import './LegalPage.css'

const supportEmail = 'support@heysolvely.com'
const support = <a href={`mailto:${supportEmail}`}>{supportEmail}</a>

interface Policy {
  path: string
  title: string
  summary: string
  sections: Array<{ title: string; content: ReactNode }>
}

const policies: Policy[] = [
  {
    path: '/terms',
    title: 'Terms of Service',
    summary: 'Rules for using the Solvely website and desktop study assistant.',
    sections: [
      { title: 'Accounts and access', content: <>Use accurate account information and keep your sign-in credentials secure. Contact {support} if someone accesses your account without permission.</> },
      { title: 'Acceptable use', content: 'Use Solvely for lawful study and work. Follow the rules of your school or workplace and obtain any permissions needed before sharing a screen capture, document, or recording. Do not impersonate others, use unauthorized payment details, evade usage limits, resell access without permission, or interfere with the service.' },
      { title: 'Your material and AI responses', content: 'You keep any rights you have in the material you submit. You authorize Solvely to process that material as needed to provide the features you use. AI responses can be inaccurate or incomplete. Check important answers against your course materials or another reliable source.' },
      { title: 'Paid plans', content: <>Recurring plans renew at the price and interval shown at checkout unless canceled. See <a href="/billing-policy">Billing &amp; Refunds</a> for cancellation and billing support.</> },
      { title: 'Service changes and misuse', content: 'Features and limits may change. Solvely may investigate suspected fraud or abuse and restrict access when reasonably needed to protect accounts, users, or the service. These terms do not limit rights that applicable law gives you.' },
      { title: 'Questions', content: <>For questions about these terms, contact {support}.</> },
    ],
  },
  {
    path: '/privacy',
    title: 'Privacy Policy',
    summary: 'How Solvely handles information when you use the website and desktop app.',
    sections: [
      { title: 'Information you provide', content: 'We process account details, such as your name and email address, and any onboarding answers or support messages you submit. If you request a download link by email, we use that address to send the link.' },
      { title: 'Screen help and transcription', content: 'When you ask for screen help, Solvely can send your prompt and selected screen context to an AI provider to generate a response. When you start transcription, audio from the source you select is sent to Deepgram to generate text. The desktop app can retain session history, including messages and transcripts, on your device. Only capture or record material you have permission to use.' },
      { title: 'Service providers and billing', content: 'Solvely uses service providers for account authentication, hosting, email delivery, AI responses, and transcription. Google can process sign-in when you choose Google sign-in. Stripe processes payments and provides billing and subscription information used to manage your plan.' },
      { title: 'How we use information', content: 'We use information to provide the features you request, manage accounts and subscriptions, respond to support requests, and investigate technical issues or suspected abuse.' },
      { title: 'Privacy requests', content: <>Contact {support} to ask about accessing, correcting, or deleting account information. Parents and guardians can use the same address to raise concerns about a child’s information.</> },
    ],
  },
  {
    path: '/billing-policy',
    title: 'Billing & Refunds',
    summary: 'How subscription renewals, cancellation requests, and billing issues are handled.',
    sections: [
      { title: 'Recurring payments', content: <>The <a href="/pricing">pricing page</a> shows plan amounts and billing intervals. Review the full charge and renewal details at Stripe Checkout before subscribing. Plans renew at the stated interval until canceled.</> },
      { title: 'Cancellation requests', content: <>To request cancellation, email {support} from the address associated with your account. Include your receipt or invoice reference if available. Request cancellation before the next renewal date and keep the confirmation for your records.</> },
      { title: 'Refunds and billing errors', content: <>Contact {support} about a duplicate charge, an unrecognized payment, or a refund request. Include the charge date and receipt reference. Refund eligibility depends on the purchase terms and applicable law. Your statutory rights still apply.</> },
      { title: 'Payment information', content: 'Stripe handles payment details. Do not send your full card number, security code, or account password by email.' },
    ],
  },
  {
    path: '/security',
    title: 'Security',
    summary: 'How to report a security issue or suspected account misuse.',
    sections: [
      { title: 'Account and payment safety', content: 'Use a unique password if you sign in with email and keep your sign-in details private. Enter payment details in Stripe Checkout. Solvely support does not need your password or full card number.' },
      { title: 'Report a security issue', content: <>Email {support} with the affected feature, the app version if known, and enough detail to help us reproduce the issue safely. Redact credentials and other people’s information from any screenshots or logs you share.</> },
    ],
  },
]

export function getLegalPage(path: string) {
  return policies.find((policy) => policy.path === path)
}

export function LegalPage({ policy }: { policy: Policy }) {
  return (
    <div className="search-landing legal-page">
      <header className="search-landing-hero">
        <div className="search-landing-width">
          <a className="legal-home-link" href="/"><span aria-hidden="true">←</span> Back to Solvely</a>
          <h1 className="search-landing-title">{policy.title}</h1>
          <p>{policy.summary}</p>
        </div>
      </header>
      <main className="search-landing-width legal-page-body">
        <nav aria-label="Legal pages">
          {policies.map(({ path, title }) => (
            <a key={path} href={path} aria-current={policy.path === path ? 'page' : undefined}>{title}</a>
          ))}
        </nav>
        <article className="legal-page-policy">
          <p className="legal-draft-note">Draft for review</p>
          {policy.sections.map(({ title, content }) => (
            <section key={title}>
              <h2>{title}</h2>
              <p>{content}</p>
            </section>
          ))}
        </article>
      </main>
    </div>
  )
}
