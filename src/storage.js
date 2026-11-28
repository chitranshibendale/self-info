// All data lives in this browser's localStorage. No backend, no database.
import additions from './additions'
const KEY = 'selfinfo:v2'

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const COLORS = {
  rose: 'bg-rose-100 text-rose-700 border-rose-200',
  amber: 'bg-amber-100 text-amber-700 border-amber-200',
  emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  sky: 'bg-sky-100 text-sky-700 border-sky-200',
  violet: 'bg-violet-100 text-violet-700 border-violet-200',
  stone: 'bg-stone-200 text-stone-700 border-stone-300',
}

export const ENTRY_TYPES = {
  note: { label: 'Note', icon: '📝' },
  money: { label: 'Money', icon: '💰' },
  plan: { label: 'Plan / Goal', icon: '🎯' },
  checklist: { label: 'To-do list', icon: '✅' },
  timetable: { label: 'Timetable', icon: '🗓️' },
}

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const todayKey = () => DAYS[(new Date().getDay() + 6) % 7]

export const PLAN_STATUS = {
  planned: { label: 'Planned', cls: 'bg-sky-100 text-sky-700' },
  active: { label: 'In progress', cls: 'bg-amber-100 text-amber-700' },
  done: { label: 'Done', cls: 'bg-emerald-100 text-emerald-700' },
}

export const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    Number(n) || 0,
  )

export const moneyRemaining = (e) =>
  (Number(e.total) || 0) - (e.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0)

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function empty() {
  return { sections: [], entries: [] }
}

// An early version shipped with example entries. If the saved data is still
// made up only of those examples, treat it as empty.
const OLD_EXAMPLE_TITLES = new Set(['Glycolic Acid', 'Vitamin C Serum', 'Money lent to friend', 'Home loan EMI'])
const OLD_EXAMPLE_SECTIONS = new Set(['Beauty', 'Money', 'Future Plans'])
const isOldExampleData = (d) =>
  d.entries.length > 0 &&
  d.entries.every((e) => OLD_EXAMPLE_TITLES.has(e.title)) &&
  d.sections.every((s) => OLD_EXAMPLE_SECTIONS.has(s.name))

function readSaved() {
  try {
    localStorage.removeItem('selfinfo:v1')
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const data = JSON.parse(raw)
      if (Array.isArray(data.sections) && Array.isArray(data.entries)) {
        return isOldExampleData(data) ? empty() : data
      }
    }
  } catch {
    /* fall through to empty */
  }
  return empty()
}

// Items and updates listed in additions.js are applied once. Their ids are remembered in
// `applied`, so an item you later edit or delete is never re-added.
function mergeAdditions(data) {
  const applied = new Set(data.applied || [])
  const sections = [...data.sections]
  const entries = [...data.entries]
  const now = Date.now()
  for (const s of additions.sections || []) {
    if (applied.has(s.id)) continue
    if (!sections.some((x) => x.id === s.id)) sections.push(s)
    applied.add(s.id)
  }
  for (const e of additions.entries || []) {
    if (applied.has(e.id)) continue
    if (!entries.some((x) => x.id === e.id)) entries.unshift({ ...e, createdAt: now, updatedAt: now })
    applied.add(e.id)
  }
  // One-time changes to things that were already added (e.g. a new timetable row).
  for (const u of additions.updates || []) {
    if (applied.has(u.id)) continue
    const i = entries.findIndex((x) => x.id === u.entryId)
    if (i >= 0) entries[i] = { ...u.apply(entries[i]), updatedAt: now }
    applied.add(u.id)
  }
  return { ...data, sections, entries, applied: [...applied] }
}

export function load() {
  return mergeAdditions(readSaved())
}

export function save(data) {
  try {
    if (isOldExampleData(data)) data = { ...empty(), applied: data.applied }
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage full or blocked */
  }
}

export function exportBackup(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `self-info-backup-${today()}.json`
  a.click()
  URL.revokeObjectURL(a.href)
}

export function parseBackup(text) {
  const data = JSON.parse(text)
  if (!Array.isArray(data.sections) || !Array.isArray(data.entries)) throw new Error('Not a Self Info backup file')
  return data
}
