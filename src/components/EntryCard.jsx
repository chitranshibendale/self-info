import Timetable from './Timetable'
import { COLORS, ENTRY_TYPES, PLAN_STATUS, formatINR, moneyRemaining } from '../storage'

export default function EntryCard({ entry, section, showSection, onOpen, onTogglePin, onToggleItem }) {
  const lines = (entry.body || '').split('\n').map((l) => l.trim()).filter(Boolean)

  return (
    <article
      onClick={onOpen}
      className={`group relative min-w-0 ${entry.type === 'timetable' ? 'sm:col-span-2 xl:col-span-3' : ''} flex cursor-pointer flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="mb-1 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
            <span>{ENTRY_TYPES[entry.type]?.icon}</span>
            {showSection && section && (
              <span className={`rounded-full border px-2 py-0.5 ${COLORS[section.color] || COLORS.stone}`}>
                {section.emoji} {section.name}
              </span>
            )}
          </div>
          <h3 className="text-lg font-semibold leading-snug text-stone-900">{entry.title || 'Untitled'}</h3>
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation()
            onTogglePin()
          }}
          title={entry.pinned ? 'Unpin' : 'Pin to top'}
          className={`shrink-0 rounded-lg p-1.5 text-lg transition ${
            entry.pinned ? 'opacity-100' : 'opacity-30 grayscale hover:opacity-80'
          }`}
        >
          📌
        </button>
      </div>

      {entry.type === 'money' && <MoneySummary entry={entry} />}
      {entry.type === 'plan' && <PlanSummary entry={entry} />}
      {entry.type === 'timetable' && <Timetable slots={entry.slots || []} />}
      {entry.type === 'checklist' && <Checklist items={entry.items || []} onToggle={onToggleItem} />}

      {lines.length > 0 && (
        <ul className="space-y-1 text-sm text-stone-700">
          {lines.slice(0, 6).map((l, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400" />
              <span>{l.replace(/^[-•*]\s*/, '')}</span>
            </li>
          ))}
          {lines.length > 6 && <li className="pl-3.5 text-stone-400">+{lines.length - 6} more…</li>}
        </ul>
      )}

      {entry.tags?.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
          {entry.tags.map((t) => (
            <span key={t} className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
              #{t}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}

function MoneySummary({ entry }) {
  const total = Number(entry.total) || 0
  const remaining = moneyRemaining(entry)
  const paid = total - remaining
  const pct = total > 0 ? Math.min(100, Math.max(0, (paid / total) * 100)) : 0
  const owedToMe = entry.direction !== 'iOwe'
  const settled = remaining <= 0 && total > 0

  return (
    <div className="rounded-xl bg-stone-50 p-3">
      <div className="text-xs text-stone-500">
        {owedToMe ? `${entry.person || 'Someone'} owes me` : `I owe ${entry.person || 'someone'}`}
      </div>
      <div className={`text-2xl font-bold ${settled ? 'text-emerald-600' : owedToMe ? 'text-rose-600' : 'text-amber-600'}`}>
        {settled ? 'Settled ✓' : formatINR(remaining)}
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 flex justify-between text-xs text-stone-500">
        <span>Paid {formatINR(paid)}</span>
        <span>Total {formatINR(total)}</span>
      </div>
    </div>
  )
}

function PlanSummary({ entry }) {
  const st = PLAN_STATUS[entry.status] || PLAN_STATUS.planned
  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${st.cls}`}>{st.label}</span>
      {entry.when && <span className="text-stone-600">🗓 {entry.when}</span>}
      {Number(entry.amount) > 0 && <span className="font-semibold text-stone-800">{formatINR(entry.amount)}</span>}
    </div>
  )
}

function Checklist({ items, onToggle }) {
  const done = items.filter((i) => i.done).length
  const pct = items.length ? (done / items.length) * 100 : 0
  // Open tasks first (in priority order), finished ones at the bottom.
  const ordered = [...items.map((it, n) => ({ ...it, n: n + 1 }))].sort((a, b) => Number(a.done) - Number(b.done))

  return (
    <div onClick={(e) => e.stopPropagation()} className="cursor-default">
      <div className="mb-2 flex items-center justify-between text-xs text-stone-500">
        <span>{items.length - done} left</span>
        <span>
          {done}/{items.length} done
        </span>
      </div>
      <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-stone-200">
        <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <ul className="space-y-1">
        {ordered.map((it) => (
          <li key={it.id}>
            <label className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-stone-50">
              <input
                type="checkbox"
                checked={!!it.done}
                onChange={() => onToggle(it.id)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
              />
              <span className={`flex-1 text-sm ${it.done ? 'text-stone-400 line-through' : 'text-stone-800'}`}>
                {!it.done && <span className="mr-1.5 font-semibold text-rose-500">{it.n}.</span>}
                {it.text}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  )
}
