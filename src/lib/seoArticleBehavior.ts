let frame = 0

function updateArticleContents() {
  frame = 0
  document.querySelectorAll<HTMLElement>('[data-article-contents]').forEach(nav => {
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'))
    let current: HTMLAnchorElement | undefined = links[0]
    for (const link of links) {
      const section = document.getElementById(link.hash.slice(1))
      if (section && section.getBoundingClientRect().top <= 145) current = link
    }
    if (window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      current = links.at(-1)
    }
    for (const link of links) {
      if (link === current) link.setAttribute('aria-current', 'location')
      else link.removeAttribute('aria-current')
    }
  })
}

function scheduleArticleUpdate() {
  if (!frame) frame = window.requestAnimationFrame(updateArticleContents)
}

updateArticleContents()
window.addEventListener('scroll', scheduleArticleUpdate, { passive: true })
window.addEventListener('resize', scheduleArticleUpdate)
window.addEventListener('hashchange', scheduleArticleUpdate)
window.addEventListener('pageshow', scheduleArticleUpdate)

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.cancelAnimationFrame(frame)
    window.removeEventListener('scroll', scheduleArticleUpdate)
    window.removeEventListener('resize', scheduleArticleUpdate)
    window.removeEventListener('hashchange', scheduleArticleUpdate)
    window.removeEventListener('pageshow', scheduleArticleUpdate)
  })
}
