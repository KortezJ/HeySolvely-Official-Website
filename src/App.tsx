import { Hero } from './Hero'
import { DesktopAuthPage } from './DesktopAuthPage'

function App() {
  if (window.location.pathname === '/desktop-auth') return <DesktopAuthPage />
  return <Hero />
}

export default App
