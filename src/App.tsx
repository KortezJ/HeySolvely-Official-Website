import { Hero } from './Hero'
import { DesktopAuthPage } from './DesktopAuthPage'
import { OnboardingPage } from './OnboardingPage'

function App() {
  if (window.location.pathname === '/desktop-auth') return <DesktopAuthPage />
  if (['/onboarding', '/onboarding/'].includes(window.location.pathname)) return <OnboardingPage />
  if (['/pricing', '/pricing/'].includes(window.location.pathname)) return <Hero showPricing />
  if (['/blog', '/blog/'].includes(window.location.pathname)) {
    return (
      <main className="blog-page">
        <a href="/">Back to HeySolvely</a>
        <h1>Blog</h1>
        <p>Posts will appear here.</p>
      </main>
    )
  }
  return <Hero />
}

export default App
