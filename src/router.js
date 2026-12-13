import { useCallback, useEffect, useState } from 'react'

// Each section gets its own URL: /food, /to-do, /calorie-tracker …
// The home page (/) opens the first section (Routine).
// BASE_URL is '/' locally and '/self-info/' on GitHub Pages.
const BASE = import.meta.env.BASE_URL

export const slugOf = (section) => section.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const slugFromLocation = () => decodeURIComponent(window.location.pathname.slice(BASE.length).replace(/\/+$/, ''))

// Go to a card on another page, e.g. openEntry('recipes', 'food-boiled-eggs').
// The page switches through the popstate listener below, then App scrolls to the card.
export function openEntry(slug, id) {
  window.history.pushState(null, '', `${BASE}${slug}#entry-${id}`)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

export function useSectionRoute(sections) {
  const find = useCallback((slug) => sections.find((s) => slugOf(s) === slug), [sections])

  const resolve = useCallback(() => find(slugFromLocation()) || sections[0], [find, sections])
  const [current, setCurrent] = useState(resolve)

  // Fix the address bar if it points at an unknown section.
  useEffect(() => {
    const slug = slugFromLocation()
    if (slug && !find(slug)) window.history.replaceState(null, '', BASE)
  }, [find])

  // Back / forward buttons.
  useEffect(() => {
    const onPop = () => setCurrent(resolve())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [resolve])

  useEffect(() => {
    document.title = current ? `${current.name} · Self Info` : 'Self Info'
  }, [current])

  const go = useCallback((section) => {
    const url = section === sections[0] ? BASE : BASE + slugOf(section)
    if (window.location.pathname !== url) window.history.pushState(null, '', url)
    setCurrent(section)
    window.scrollTo(0, 0)
  }, [sections])

  return [current, go]
}
