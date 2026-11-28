// Display-only trackers. Dates are 'YYYY-MM-DD' strings from data.js.

const parse = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}
const startOfToday = () => {
  const n = new Date()
  return new Date(n.getFullYear(), n.getMonth(), n.getDate())
}
const daysBetween = (a, b) => Math.round((b - a) / 86_400_000)
export const fmtDate = (d, withYear = true) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) })

const addInterval = (date, every) => {
  const d = new Date(date)
  if (every.months) d.setMonth(d.getMonth() + every.months)
  if (every.weeks) d.setDate(d.getDate() + every.weeks * 7)
  if (every.days) d.setDate(d.getDate() + every.days)
  return d
}
const everyText = (every) =>
  every.months ? (every.months === 1 ? 'Every month' : `Every ${every.months} months`)
  : every.weeks ? (every.weeks === 1 ? 'Every week' : `Every ${every.weeks} weeks`)
  : `Every ${every.days} days`

// Self-care treatments: last done, and the earliest date to do it again.
export function CareTracker({ items }) {
  const today = startOfToday()
  return (
    <ul className="space-y-3">
      {items.map((it) => {
        const history = [...(it.history || [])].sort().reverse()
        const last = history[0] ? parse(history[0]) : null
        const next = last ? addInterval(last, it.every) : null
        const wait = next ? daysBetween(today, next) : 0
        const due = !next || wait <= 0

        return (
          <li key={it.name} className="rounded-xl border border-stone-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-base font-semibold text-stone-900">{it.name}</div>
                <div className="text-xs text-stone-500">{everyText(it.every)}</div>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  due ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {!next ? 'Not done yet' : due ? (wait === 0 ? 'Due today' : `Due · ${-wait} days ago`) : `Wait ${wait} day${wait === 1 ? '' : 's'}`}
              </span>
            </div>

            {last && (
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-stone-50 px-3 py-2">
                  <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">Last done</div>
                  <div className="font-semibold text-stone-800">{fmtDate(last)}</div>
                </div>
                <div className={`rounded-lg px-3 py-2 ${due ? 'bg-emerald-50' : 'bg-amber-50'}`}>
                  <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">Next, not before</div>
                  <div className="font-semibold text-stone-800">{fmtDate(next)}</div>
                </div>
              </div>
            )}

            {history.length > 1 && (
              <div className="mt-2 text-xs text-stone-500">
                Earlier: {history.slice(1).map((h) => fmtDate(parse(h))).join(' · ')}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

// A plain log of dates (single days or ranges), newest first, grouped by year.
export function DateLog({ dates }) {
  const today = startOfToday()
  const rows = [...dates]
    .map((d) => ({ from: parse(d.from), to: d.to ? parse(d.to) : null, reminder: d.reminder }))
    .sort((a, b) => a.from - b.from)
    .map((r, i, arr) => ({ ...r, gap: i > 0 ? daysBetween(arr[i - 1].from, r.from) : null }))
  const latest = rows[rows.length - 1]
  const byYear = {}
  for (const r of [...rows].reverse()) (byYear[r.from.getFullYear()] ||= []).push(r)

  const upcoming = rows.filter((r) => r.reminder && daysBetween(today, parse(r.reminder.date)) >= 0)

  return (
    <div className="space-y-4">
      {upcoming.map((r) => (
        <Reminder key={r.reminder.date} {...r.reminder} today={today} big />
      ))}
      {latest && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="rounded-lg bg-stone-900 px-3 py-2.5 text-white">
            <div className="text-[11px] font-medium uppercase tracking-wide text-stone-400">Latest</div>
            <div className="font-semibold">
              {fmtDate(latest.from, false)}
              {latest.to && ` – ${fmtDate(latest.to, false)}`}
            </div>
          </div>
          <div className="rounded-lg bg-stone-100 px-3 py-2.5">
            <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">Days since</div>
            <div className="font-semibold text-stone-900">{daysBetween(latest.to || latest.from, today)} days</div>
          </div>
        </div>
      )}

      {Object.keys(byYear)
        .sort((a, b) => b - a)
        .map((year) => (
          <div key={year}>
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-400">{year}</div>
            <ol className="divide-y divide-stone-100 rounded-xl border border-stone-200">
              {byYear[year].map((r) => (
                <li key={r.from.toISOString()} className="px-3 py-2.5 text-sm">
                  <div className="flex items-center justify-between gap-3">
                  <span className="font-medium text-stone-800">
                    {fmtDate(r.from, false)}
                    {r.to && (
                      <>
                        {' – '}
                        {fmtDate(r.to, false)}
                        <span className="ml-1.5 text-xs font-normal text-stone-500">({daysBetween(r.from, r.to) + 1} days)</span>
                      </>
                    )}
                  </span>
                  {r.gap !== null && <span className="shrink-0 text-xs text-stone-500">+{r.gap} days</span>}
                  </div>
                  {r.reminder && <Reminder {...r.reminder} today={today} />}
                </li>
              ))}
            </ol>
          </div>
        ))}
    </div>
  )
}

function Reminder({ date, text, today, big = false }) {
  const d = parse(date)
  const left = daysBetween(today, d)
  const when = left === 0 ? 'today' : left === 1 ? 'tomorrow' : left > 0 ? `in ${left} days` : `${-left} days ago`
  return (
    <div
      className={`flex items-center gap-2 rounded-lg border ${
        left >= 0 ? 'border-amber-300 bg-amber-50 text-amber-900' : 'border-stone-200 bg-stone-50 text-stone-500'
      } ${big ? 'px-3 py-2.5 text-sm' : 'mt-2 px-2.5 py-1.5 text-xs'}`}
    >
      <span>⏰</span>
      <span className="flex-1">
        <strong>{text}</strong> · {fmtDate(d)}
      </span>
      <span className="shrink-0 font-semibold">{when}</span>
    </div>
  )
}
