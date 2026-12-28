import './ReferralPage.css'

export function ReferralPage() {
  return (
    <main className="referral-page">
      <header className="referral-nav"><a href="/">← HeySolvely</a><a href="/pricing">View plans</a></header>
      <section className="referral-hero">
        <span className="referral-eyebrow">REFER &amp; EARN · PREVIEW</span>
        <h1>Study better together.</h1>
        <p>Give a friend 50% off their first yearly plan and earn a free month when their payment is confirmed.</p>
        <div className="referral-rewards">
          <article><span>FOR YOUR FRIEND</span><strong>50% off</strong><p>Their first yearly plan.</p></article>
          <article><span>FOR YOU</span><strong>One month free</strong><p>After your friend’s payment is confirmed.</p></article>
        </div>
        <div className="referral-notice"><strong>Coming soon</strong><p>Invites and rewards aren’t available yet. This page is a preview of the referral program.</p></div>
      </section>
      <section className="referral-history"><h2>Your referrals</h2><p>Referral activity will appear here once the program is available.</p></section>
    </main>
  )
}
