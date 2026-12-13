import { useEffect } from 'react'
import CardLayout from './components/CardLayout'
import Motivation from './components/Motivation'
import data from './data'
import { slugOf, useSectionRoute } from './router'

// Read-only site: everything shown comes from data.js. Nothing can be added or edited here.
const { sections, entries } = data

export default function App() {
  // The URL decides the section: / opens Routine, /food opens Food, and so on.
  const [current, go] = useSectionRoute(sections)
  const view = current?.id
  const visible = entries.filter((e) => e.sectionId === view)

  // A link like /recipes#entry-food-boiled-eggs scrolls to that card and flashes it.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id.startsWith('entry-')) return
    const t = setTimeout(() => {
      const el = document.getElementById(id)
      if (!el) return
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      el.classList.add('ring-4', 'ring-amber-400')
      setTimeout(() => el.classList.remove('ring-4', 'ring-amber-400'), 1800)
    }, 100)
    return () => clearTimeout(t)
  }, [view])

  const navBtn = (active) =>
    `flex items-center gap-2 rounded-lg px-3 py-2 lg:w-full text-left text-sm whitespace-nowrap ${
      active ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-200/60'
    }`

  return (
    <div className="min-h-full lg:flex">
      {/* Sidebar (top bar on mobile) */}
      <aside className="border-b border-stone-200 bg-stone-100/70 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="safe-top flex h-full flex-col gap-4 p-4">
          <div className="flex items-center gap-2 px-1">
            <span className="text-2xl">📒</span>
            <div>
              <h1 className="text-lg font-bold text-stone-900">Self Info</h1>
              <p className="text-xs text-stone-500">Everything I need to remember</p>
            </div>
          </div>

          <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:flex-col lg:overflow-visible">
            {sections.map((s) => (
              <a
                key={s.id}
                href={s === sections[0] ? import.meta.env.BASE_URL : import.meta.env.BASE_URL + slugOf(s)}
                className={navBtn(view === s.id)}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return // allow open in new tab
                  e.preventDefault()
                  go(s)
                }}
              >
                {s.emoji} <span className="flex-1">{s.name}</span>
              </a>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main */}
      <main className="safe-bottom min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <Motivation />

          <h2 className="mb-4 text-xl font-semibold text-stone-900">
            {current?.emoji} {current?.name}
          </h2>

          {visible.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center text-stone-500">Nothing here yet.</div>
          ) : (
            <div className="space-y-8">
              {visible.some((e) => !e.group) && <CardLayout entries={visible.filter((e) => !e.group)} />}
              {(current?.groups || []).map((g) => {
                const inGroup = visible.filter((e) => e.group === g.id)
                return (
                  <section key={g.id}>
                    <h3 className="mb-3 flex items-center gap-2 border-b border-stone-200 pb-2 text-lg font-semibold text-stone-900">
                      {g.emoji} {g.name}
                    </h3>
                    {inGroup.length ? (
                      <CardLayout entries={inGroup} />
                    ) : (
                      <div className="rounded-xl border-2 border-dashed border-stone-200 p-6 text-center text-sm text-stone-400">Nothing added yet</div>
                    )}
                  </section>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
