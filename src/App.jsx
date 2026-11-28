import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import EntryCard from './components/EntryCard'
import Motivation from './components/Motivation'
import EntryEditor from './components/EntryEditor'
import SectionEditor from './components/SectionEditor'
import { COLORS, exportBackup, formatINR, load, moneyRemaining, parseBackup, save, uid } from './storage'

const ALL = '__all'
const PINNED = '__pinned'

export default function App() {
  const [data, setData] = useState(load)
  const [view, setView] = useState(ALL)
  const [query, setQuery] = useState('')
  const [editingEntry, setEditingEntry] = useState(null)
  const [editingSection, setEditingSection] = useState(null)
  const searchRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => save(data), [data])

  const { sections, entries } = data
  const sectionById = useMemo(() => Object.fromEntries(sections.map((s) => [s.id, s])), [sections])
  const currentSection = sectionById[view]

  // If the viewed section was deleted, go back to All.
  useEffect(() => {
    if (view !== ALL && view !== PINNED && !sectionById[view]) setView(ALL)
  }, [view, sectionById])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    let list = entries
    if (q) {
      // Search always looks across everything.
      list = list.filter((e) =>
        [e.title, e.body, e.person, e.when, sectionById[e.sectionId]?.name, ...(e.tags || []), ...(e.slots || []).flatMap((sl) => Object.values(sl.days || {})), ...(e.items || []).map((it) => it.text)]
          .filter(Boolean)
          .some((f) => String(f).toLowerCase().includes(q)),
      )
    } else if (view === PINNED) list = list.filter((e) => e.pinned)
    else if (view !== ALL) list = list.filter((e) => e.sectionId === view)
    return [...list].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updatedAt - a.updatedAt)
  }, [entries, view, query, sectionById])

  const totals = useMemo(() => {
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
  }, [entries])

  const newEntry = useCallback(() => {
    if (!sections.length) return setEditingSection({ name: '', emoji: '📝', color: 'stone' })
    setEditingEntry({
      id: uid(),
      sectionId: currentSection?.id || sections[0].id,
      type: 'note',
      title: '',
      body: '',
      tags: [],
      pinned: false,
      payments: [],
      direction: 'owedToMe',
      status: 'planned',
      slots: [],
      items: [],
    })
  }, [sections, currentSection])

  // Shortcuts: "/" to search, "n" for new entry.
  useEffect(() => {
    const onKey = (e) => {
      if (editingEntry || editingSection) return
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        newEntry()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editingEntry, editingSection, newEntry])

  const saveEntry = (entry) => {
    const now = Date.now()
    setData((d) => {
      const exists = d.entries.some((x) => x.id === entry.id)
      const next = { ...entry, updatedAt: now, createdAt: entry.createdAt || now }
      return { ...d, entries: exists ? d.entries.map((x) => (x.id === entry.id ? next : x)) : [next, ...d.entries] }
    })
    setEditingEntry(null)
  }

  const deleteEntry = (id) => {
    setData((d) => ({ ...d, entries: d.entries.filter((x) => x.id !== id) }))
    setEditingEntry(null)
  }

  const toggleItem = (entryId, itemId) =>
    setData((d) => ({
      ...d,
      entries: d.entries.map((x) =>
        x.id === entryId ? { ...x, items: (x.items || []).map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)) } : x,
      ),
    }))

  const togglePin = (id) =>
    setData((d) => ({ ...d, entries: d.entries.map((x) => (x.id === id ? { ...x, pinned: !x.pinned } : x)) }))

  const saveSection = (s) => {
    if (s.id) {
      setData((d) => ({ ...d, sections: d.sections.map((x) => (x.id === s.id ? s : x)) }))
    } else {
      const created = { ...s, id: uid() }
      setData((d) => ({ ...d, sections: [...d.sections, created] }))
      setView(created.id)
    }
    setEditingSection(null)
  }

  const deleteSection = (id) => {
    setData((d) => ({
      ...d,
      sections: d.sections.filter((x) => x.id !== id),
      entries: d.entries.filter((x) => x.sectionId !== id),
    }))
    setEditingSection(null)
    setView(ALL)
  }

  const importBackup = async (file) => {
    try {
      const imported = parseBackup(await file.text())
      if (confirm(`Replace everything with this backup (${imported.entries.length} entries)? Your current data will be overwritten.`)) {
        setData(imported)
        setView(ALL)
      }
    } catch (err) {
      alert(`Could not import: ${err.message}`)
    }
  }

  const countFor = (id) => entries.filter((e) => e.sectionId === id).length
  const heading = query ? `Search: “${query}”` : view === ALL ? 'Everything' : view === PINNED ? 'Pinned' : `${currentSection?.emoji} ${currentSection?.name}`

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
            <button className={navBtn(view === ALL && !query)} onClick={() => { setView(ALL); setQuery('') }}>
              🗂 <span className="flex-1">All</span>
              <span className="text-xs opacity-60">{entries.length}</span>
            </button>
            <button className={navBtn(view === PINNED && !query)} onClick={() => { setView(PINNED); setQuery('') }}>
              📌 <span className="flex-1">Pinned</span>
              <span className="text-xs opacity-60">{entries.filter((e) => e.pinned).length}</span>
            </button>
            <div className="mx-2 my-1 hidden border-t border-stone-200 lg:block" />
            <div className="hidden px-3 pt-1 text-xs font-medium uppercase tracking-wide text-stone-400 lg:block">Sections</div>
            {sections.map((s) => (
              <div key={s.id} className="group relative">
                <button className={navBtn(view === s.id && !query)} onClick={() => { setView(s.id); setQuery('') }}>
                  {s.emoji} <span className="flex-1">{s.name}</span>
                  <span className="text-xs opacity-60 lg:group-hover:hidden">{countFor(s.id)}</span>
                </button>
                <button
                  onClick={() => setEditingSection(s)}
                  className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded px-1 text-xs text-stone-400 hover:text-stone-900 lg:group-hover:block"
                  title="Edit section"
                >
                  ✎
                </button>
              </div>
            ))}
            <button
              className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm text-stone-500 hover:bg-stone-200/60 hover:text-stone-900"
              onClick={() => setEditingSection({ name: '', emoji: '📝', color: 'stone' })}
            >
              ＋ New section
            </button>
          </nav>

          <div className="mt-auto hidden space-y-1 border-t border-stone-200 pt-3 lg:block">
            <p className="px-1 pb-1 text-xs text-stone-400">Saved in this browser only. Export regularly as a backup.</p>
            <button onClick={() => exportBackup(data)} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-200/60">
              ⬇️ Export backup
            </button>
            <button onClick={() => fileRef.current?.click()} className="w-full rounded-lg px-3 py-2 text-left text-sm text-stone-700 hover:bg-stone-200/60">
              ⬆️ Import backup
            </button>
          </div>
        </div>
      </aside>

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) importBackup(f)
          e.target.value = ''
        }}
      />

      {/* Main */}
      <main className="safe-bottom min-w-0 flex-1 px-4 py-5 sm:px-8 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400">🔍</span>
              <input
                ref={searchRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Escape' && (setQuery(''), e.currentTarget.blur())}
                placeholder="Search everything…"
                className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-9 text-sm shadow-sm outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200"
              />
              {query && (
                <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700">
                  ✕
                </button>
              )}
            </div>
            <button onClick={newEntry} className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-stone-700">
              ＋ New entry
            </button>
          </div>

          {!query && <Motivation />}

          {view === ALL && !query && (
            <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
              <Stat label="To-dos left" value={totals.todosLeft} tone="text-emerald-600" />
              <Stat label="Others owe me" value={formatINR(totals.owedToMe)} tone="text-rose-600" />
              <Stat label="I owe others" value={formatINR(totals.iOwe)} tone="text-amber-600" />
              <Stat label="Open plans & goals" value={totals.openPlans} tone="text-sky-600" />
            </div>
          )}

          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-stone-900">{heading}</h2>
            <div className="flex items-center gap-3">
              {currentSection && !query && (
                <button
                  onClick={() => setEditingSection(currentSection)}
                  className={`rounded-full border px-3 py-1 text-xs ${COLORS[currentSection.color] || COLORS.stone}`}
                >
                  ✎ Edit section
                </button>
              )}
              <span className="text-sm text-stone-500">
                {visible.length} item{visible.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {visible.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-200 p-12 text-center text-stone-500">
              {query ? 'Nothing matches your search.' : sections.length ? 'Nothing here yet.' : 'No sections yet. Create your first one, like Beauty or Money.'}
              {!query && (
                <div className="mt-3">
                  <button onClick={newEntry} className="text-sm font-medium text-stone-900 underline">
                    {sections.length ? 'Add the first entry' : 'Create a section'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((e) => (
                <EntryCard
                  key={e.id}
                  entry={e}
                  section={sectionById[e.sectionId]}
                  showSection={view === ALL || view === PINNED || !!query}
                  onOpen={() => setEditingEntry(e)}
                  onTogglePin={() => togglePin(e.id)}
                  onToggleItem={(itemId) => toggleItem(e.id, itemId)}
                />
              ))}
            </div>
          )}

          {/* Backup buttons for mobile */}
          <div className="mt-10 flex flex-wrap justify-center gap-2 text-sm lg:hidden">
            <button onClick={() => exportBackup(data)} className="rounded-lg border border-stone-300 px-3 py-2 text-stone-700">
              ⬇️ Export backup
            </button>
            <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-stone-300 px-3 py-2 text-stone-700">
              ⬆️ Import backup
            </button>
          </div>
        </div>
      </main>

      {editingEntry && (
        <EntryEditor
          entry={editingEntry}
          sections={sections}
          onSave={saveEntry}
          onDelete={deleteEntry}
          onClose={() => setEditingEntry(null)}
        />
      )}
      {editingSection && (
        <SectionEditor
          section={editingSection}
          entryCount={editingSection.id ? countFor(editingSection.id) : 0}
          onSave={saveSection}
          onDelete={deleteSection}
          onClose={() => setEditingSection(null)}
        />
      )}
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
