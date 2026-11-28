import { useMemo, useState } from 'react'
import EntryCard from './components/EntryCard'
import Motivation from './components/Motivation'
import data from './data'
import { formatINR, moneyRemaining } from './utils'

// Read-only site: everything shown comes from data.js. Nothing can be added or edited here.
const ALL = '__all'
const PINNED = '__pinned'

const { sections, entries } = data
const sectionById = Object.fromEntries(sections.map((s) => [s.id, s]))

const totals = (() => {
  let owedToMe = 0
  let iOwe = 0
  for (const e of entries) {
    if (e.type !== 'money') continue
    const r = Math.max(0, moneyRemaining(e))
    if (e.direction === 'iOwe') iOwe += r
    else owedToMe += r
  }
  const openPlans = entries.filter((e) => e.type === 'plan' && e.status !== 'done').length
  const todosLeft = entries.filter((e) => e.type === 'checklist').reduce((n, e) => n + (e.items || []).filter((i) => !i.done).length, 0)
  return { owedToMe, iOwe, openPlans, todosLeft }
})()

export default function App() {
  const [view, setView] = useState(ALL)
  const currentSection = sectionById[view]

  const visible = useMemo(() => {
    let list = entries
    if (view === PINNED) list = list.filter((e) => e.pinned)
    else if (view !== ALL) list = list.filter((e) => e.sectionId === view)
    // Pinned first, otherwise keep the order from data.js.
    return [...list].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned))
  }, [view])

  const heading = view === ALL ? 'Everything' : view === PINNED ? 'Pinned' : `${currentSection?.emoji} ${currentSection?.name}`
  const countFor = (id) => entries.filter((e) => e.sectionId === id).length

  const navBtn = (active) =>
    `flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition whitespace-nowrap ${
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
            <button className={navBtn(view === ALL)} onClick={() => setView(ALL)}>
              🗂 <span className="flex-1">All</span>
              <span className="text-xs opacity-60">{entries.length}</span>
            </button>
            <button className={navBtn(view === PINNED)} onClick={() => setView(PINNED)}>
              📌 <span className="flex-1">Pinned</span>
              <span className="text-xs opacity-60">{entries.filter((e) => e.pinned).length}</span>
            </button>
            <div className="mx-2 my-1 hidden border-t border-stone-200 lg:block" />
            <div className="hidden px-3 pt-1 text-xs font-medium uppercase tracking-wide text-stone-400 lg:block">Sections</div>
            {sections.map((s) => (
              <button key={s.id} className={navBtn(view === s.id)} onClick={() => setView(s.id)}>
                {s.emoji} <span className="flex-1">{s.name}</span>
                <span className="text-xs opacity-60">{countFor(s.id)}</span>
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main */}
      <main className="safe-bottom min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <Motivation />

          {view === ALL && (
            <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              <Stat label="To-dos left" value={totals.todosLeft} tone="text-emerald-600" />
              <Stat label="Others owe me" value={formatINR(totals.owedToMe)} tone="text-rose-600" />
              <Stat label="I owe others" value={formatINR(totals.iOwe)} tone="text-amber-600" />
              <Stat label="Open plans & goals" value={totals.openPlans} tone="text-sky-600" />
            </div>
          )}

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-stone-900">{heading}</h2>
            <span className="text-sm text-stone-500">
              {visible.length} item{visible.length === 1 ? '' : 's'}
            </span>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center text-stone-500">Nothing here yet.</div>
          ) : (
            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((e) => (
                <EntryCard key={e.id} entry={e} section={sectionById[e.sectionId]} showSection={view === ALL || view === PINNED} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

function Stat({ label, value, tone }) {
  return (
    <div className="min-w-0 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4">
      <div className="text-[10px] font-medium uppercase leading-tight tracking-wide text-stone-500 sm:text-xs">{label}</div>
      <div className={`mt-1 truncate text-lg font-bold sm:text-2xl ${tone}`}>{value}</div>
    </div>
  )
}
