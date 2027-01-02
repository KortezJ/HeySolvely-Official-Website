import type { ReactNode } from 'react'

const title = '#1 Invisible AI Tutor That Sees, Solves, and Explains'
const titleParts = [...title.matchAll(/\S+|\s+/g)]

export function HomeHeroIntro({ children, renderInvisible }: {
  children: ReactNode
  renderInvisible?: (offset: number) => ReactNode
}) {
  return (
    <div className="hero-content">
      <h1 className="hero-title" aria-label={title}>
        {titleParts.map(({ 0: part, index: offset = 0 }) => {
          if (/^\s+$/.test(part)) return part
          if (part === 'Invisible' && renderInvisible) return renderInvisible(offset)
          return (
            <span className={'hero-title-word' + (part === 'Invisible' ? ' hero-title-brush' : '')} aria-hidden="true" key={offset}>
              {Array.from(part, (character, index) => (
                <span className="hero-title-letter" key={index} style={{ animationDelay: `${160 + (offset + index) * 15}ms` }}>
                  {character}
                </span>
              ))}
            </span>
          )
        })}
      </h1>
      <hr className="hero-divider" aria-hidden="true" />
      <p className="hero-subtitle">
        <span>Solvely gives real-time answers,</span>{' '}
        <span className="hero-subtitle-keep">step-by-step solutions,</span>{' '}
        <span>and clear explanations</span>
        <br className="hero-subtitle-break" />{' '}
        <span>{'for\u00a0homework and exam prep,'}</span>{' '}
        <span className="hero-subtitle-keep">all while completely undetectable.</span>
      </p>
      <div className="hero-actions">{children}</div>
    </div>
  )
}

export function HomeDemo() {
  return (
    <section id="homework-demo" className="demo-container-wrapper" aria-label="Solvely demo video">
      <div className="hero-homework-demo">
        <video id="homework-demo-video" className="demo-video" aria-label="Solvely product demo"
          width={1920} height={1004} autoPlay muted playsInline loop>
          <source src="/hero-demo.mp4?v=3" type="video/mp4" />
        </video>
      </div>
    </section>
  )
}
