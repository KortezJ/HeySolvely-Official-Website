function updateScroll() {
  document.documentElement.toggleAttribute('data-seo-nav-scrolled', window.scrollY > 24)
}

function closeMenus(event: PointerEvent) {
  if (!(event.target instanceof Node)) return
  document.querySelectorAll<HTMLDetailsElement>('.seo-nav-menu[open]').forEach(menu => {
    if (!menu.contains(event.target as Node)) menu.open = false
  })
}

function closeAfterSelection(event: MouseEvent) {
  if (!(event.target instanceof Element)) return
  const action = event.target.closest('.seo-nav-panel a, .seo-nav-panel button')
  action?.closest<HTMLDetailsElement>('.seo-nav-menu')?.removeAttribute('open')
}

function handleEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape') return
  document.querySelectorAll<HTMLDetailsElement>('.seo-nav-menu[open]').forEach(menu => {
    menu.open = false
    menu.querySelector<HTMLElement>('summary')?.focus()
  })
}

document.documentElement.setAttribute('data-seo-nav-ready', '')
updateScroll()
window.addEventListener('scroll', updateScroll, { passive: true })
window.addEventListener('pageshow', updateScroll)
document.addEventListener('pointerdown', closeMenus)
document.addEventListener('keydown', handleEscape)
document.addEventListener('click', closeAfterSelection)

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.removeEventListener('scroll', updateScroll)
    window.removeEventListener('pageshow', updateScroll)
    document.removeEventListener('pointerdown', closeMenus)
    document.removeEventListener('keydown', handleEscape)
    document.removeEventListener('click', closeAfterSelection)
  })
}
