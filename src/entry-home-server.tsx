import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import { Hero } from './Hero'

export function renderHomePage(development: boolean) {
  return renderToString(
    <StaticRouter location="/">
      <Hero showDevelopmentTools={development} />
    </StaticRouter>,
  )
}
