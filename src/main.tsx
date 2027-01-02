import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.tsx'
import './index.css'
import './components/SeoNavbar.css'
import './components/SeoArticleLayout.css'
import './components/PricingContent.css'
import './components/FeatureDetailPage.css'
import './lib/seoNavbarBehavior'
import './lib/seoArticleBehavior'
import '@fontsource/open-runde/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'

const root = document.getElementById('root')!
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

if (root.dataset.homeRendered === 'true' && window.location.pathname === '/') {
  hydrateRoot(root, app)
} else {
  createRoot(root).render(app)
}
