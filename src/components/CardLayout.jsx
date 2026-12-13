import { useEffect, useState } from 'react'
import EntryCard from './EntryCard'

// Cards that need the full width (big tables and trackers).
const FULL_WIDTH_TYPES = new Set(['timetable', 'mealplan', 'money', 'care', 'body'])
const isFullWidth = (e) => FULL_WIDTH_TYPES.has(e.type) || e.wide

// 1 column on phones, 2 on tablets, 3 on laptops (same breakpoints as before).
function useColumnCount() {
  const get = () => (window.innerWidth >= 1280 ? 3 : window.innerWidth >= 640 ? 2 : 1)
  const [n, setN] = useState(get)
  useEffect(() => {
    const onResize = () => setN(get())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return n
}

// Rough card height, used to put each card under the shortest column.
const textRows = (text) => Math.ceil(String(text).length / 38) || 1
function estimateHeight(e) {
  let h = 3 + textRows(e.title)
  if (e.banner) h += 3
  if (e.alert) h += 2 + textRows(e.alert)
  for (const g of e.groups || []) h += 1.5 + g.points.reduce((n, p) => n + textRows(p), 0)
  for (const it of e.items || []) h += textRows(it.text)
  for (const line of (e.body || '').split('\n').filter(Boolean)) h += textRows(line) * (e.steps ? 1.4 : 1)
  if (e.type === 'plan') h += 3
  if (e.type === 'dates') h += 3 + (e.dates?.length || 0) * 1.6
  return h
}

// Places cards left to right into the shortest column, so there are no gaps.
function Columns({ entries, count }) {
  const cols = Array.from({ length: count }, () => ({ h: 0, items: [] }))
  for (const e of entries) {
    const target = cols.reduce((min, c) => (c.h < min.h ? c : min), cols[0])
    target.items.push(e)
    target.h += estimateHeight(e) + 1.5
  }
  return (
    <div className="flex items-start gap-4">
      {cols.map((c, i) => (
        <div key={i} className="flex min-w-0 flex-1 flex-col gap-4">
          {c.items.map((e) => (
            <EntryCard key={e.id} entry={e} />
          ))}
        </div>
      ))}
    </div>
  )
}

export default function CardLayout({ entries }) {
  const count = useColumnCount()

  // Full-width cards break the flow; the cards between them are laid out in columns.
  const blocks = []
  for (const e of entries) {
    if (isFullWidth(e)) blocks.push({ full: e })
    else if (blocks.length && blocks[blocks.length - 1].group) blocks[blocks.length - 1].group.push(e)
    else blocks.push({ group: [e] })
  }

  return (
    <div className="space-y-4">
      {blocks.map((b) =>
        b.full ? <EntryCard key={b.full.id} entry={b.full} /> : <Columns key={b.group[0].id} entries={b.group} count={count} />,
      )}
    </div>
  )
}
