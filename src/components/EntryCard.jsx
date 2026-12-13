import Timetable from './Timetable'
import MealPlan from './MealPlan'
import BodyProfile from './BodyProfile'
import { CareTracker, DateLog } from './Trackers'
import { DAYS, todayKey, PLAN_STATUS, formatINR, moneyRemaining, moneyTotal } from '../utils'
import { fmtDate } from './Trackers'

export default function EntryCard({ entry }) {
  const lines = (entry.body || '').split('\n').map((l) => l.trim()).filter(Boolean)

  return (
    <article
      id={`entry-${entry.id}`}
      className={`relative min-w-0 scroll-mt-4 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug text-stone-900">{entry.title || 'Untitled'}</h3>
        </div>
        {entry.pinned && <span className="shrink-0 text-lg" title="Pinned">📌</span>}
      </div>

      {entry.type === 'money' && <MoneySummary entry={entry} />}
      {entry.type === 'plan' && <PlanSummary entry={entry} />}
      {entry.type === 'timetable' && <Timetable slots={entry.slots || []} rowHeader={entry.rowHeader} emptyText={entry.emptyText} targets={entry.targets} dates={entry.dates} theme={entry.theme} />}
      {entry.type === 'mealplan' && <MealPlan days={entry.days} targets={entry.targets} notes={entry.notes} />}
      {entry.type === 'timetable' && entry.selfCare?.length > 0 && <SelfCare items={entry.selfCare} />}
      {entry.type === 'checklist' && <Checklist items={entry.items || []} />}
      {entry.type === 'care' && <CareTracker items={entry.items || []} />}
      {entry.type === 'body' && <BodyProfile profile={entry.profile} />}
      {entry.type === 'dates' && <DateLog dates={entry.dates || []} />}

      {entry.nutrition && (
        <div className="flex flex-wrap gap-2">
          {entry.nutrition.calories && (
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">🔥 {entry.nutrition.calories} kcal</span>
          )}
          {entry.nutrition.protein && (
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">💪 {entry.nutrition.protein} g protein</span>
          )}
        </div>
      )}

      {entry.video && (
        <a
          href={entry.video}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-gradient-to-r from-fuchsia-600 via-rose-500 to-amber-500 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90"
        >
          ▶ Watch the recipe video
        </a>
      )}

      {entry.facts && (
        <div>
          {entry.factsTitle && <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{entry.factsTitle}</h4>}
          <dl className="divide-y divide-stone-100 rounded-lg border border-stone-200 text-sm">
            {entry.facts.map((f) => (
              <div key={f.label} className={`flex justify-between gap-3 px-3 py-1.5 ${f.sub ? 'pl-6 text-stone-500' : ''}`}>
                <dt className={f.sub ? '' : 'text-stone-700'}>{f.label}</dt>
                <dd className="font-medium tabular-nums text-stone-900">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {entry.tables?.map((t) => (
        <div key={t.title}>
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{t.title}</h4>
          <dl className="divide-y divide-stone-100 rounded-lg border border-stone-200 text-sm">
            {t.rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 px-3 py-1.5">
                <dt className="text-stone-700">{label}</dt>
                <dd className="text-right font-medium text-stone-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}

      {entry.banner && (
        <div className="rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 px-4 py-3 text-center text-lg font-black uppercase tracking-wide text-white shadow-sm sm:text-xl">
          {entry.banner}
        </div>
      )}

      {entry.alert && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2.5 text-sm font-semibold text-rose-800">
          <span>⚠️</span>
          <span>{entry.alert}</span>
        </div>
      )}

      {entry.groups?.map((g) => (
        <div key={g.heading}>
          <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{g.heading}</h4>
          {entry.steps ? (
            <ol className="space-y-2">
              {g.points.map((pt, i) => (
                <li key={pt} className="flex items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">{i + 1}</span>
                  <span className="text-sm font-medium text-stone-800">{pt}</span>
                </li>
              ))}
            </ol>
          ) : (
            <ul className="space-y-1 text-sm text-stone-700">
              {g.points.map((pt) => (
                <li key={pt} className="flex gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}

      {lines.length > 0 && entry.steps && (
        <ol className="space-y-2">
          {lines.map((l, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">{i + 1}</span>
              <span className="text-sm font-medium text-stone-800">{l}</span>
            </li>
          ))}
        </ol>
      )}

      {lines.length > 0 && !entry.steps && (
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
  const total = moneyTotal(entry)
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
      {entry.breakdown?.length > 0 && <Breakdown lines={entry.breakdown} total={total} />}
      {entry.payments?.length > 0 && <Payments payments={entry.payments} total={total} />}
    </div>
  )
}

const toDate = (iso) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

function Breakdown({ lines, total }) {
  return (
    <div className="mt-4">
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">How the total adds up</div>
      <div className="rounded-lg border border-stone-200 bg-white text-sm">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-3 border-b border-stone-100 px-3 py-2">
            <span className="text-stone-700">{l.label}</span>
            <span className="font-medium tabular-nums text-stone-900">{formatINR(l.amount)}</span>
          </div>
        ))}
        <div className="flex justify-between gap-3 px-3 py-2 font-semibold">
          <span>Total</span>
          <span className="tabular-nums">{formatINR(total)}</span>
        </div>
      </div>
    </div>
  )
}

function Payments({ payments, total }) {
  let left = total
  const rows = [...payments]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((p) => {
      left -= Number(p.amount) || 0
      return { ...p, left }
    })
  return (
    <div className="mt-4">
      <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500">Payments received</div>
      <div className="overflow-hidden rounded-lg border border-stone-200 bg-white text-sm">
        <div className="grid grid-cols-3 gap-2 border-b border-stone-100 bg-stone-50 px-3 py-1.5 text-[11px] font-medium uppercase tracking-wide text-stone-500">
          <span>Date</span>
          <span className="text-right">Paid</span>
          <span className="text-right">Left after</span>
        </div>
        {rows.map((p, i) => (
          <div key={p.date + i} className="grid grid-cols-3 gap-2 border-b border-stone-100 px-3 py-2 last:border-b-0">
            <span className="text-stone-700">{fmtDate(toDate(p.date))}</span>
            <span className="text-right font-medium tabular-nums text-emerald-700">{formatINR(p.amount)}</span>
            <span className="text-right tabular-nums text-stone-600">{formatINR(p.left)}</span>
          </div>
        ))}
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
      {entry.amountText ? (
        <span className="font-semibold text-stone-800">{entry.amountText}</span>
      ) : (
        Number(entry.amount) > 0 && <span className="font-semibold text-stone-800">{formatINR(entry.amount)}</span>
      )}
    </div>
  )
}

function Checklist({ items }) {
  // Plain bullets in priority order; finished items are struck through at the bottom.
  const ordered = [...items].sort((a, b) => Number(!!a.done) - Number(!!b.done))
  if (!ordered.length) return <p className="text-sm text-stone-400">Nothing here right now ✓</p>
  return (
    <ul className="space-y-1 text-sm text-stone-700">
      {ordered.map((it) => (
        <li key={it.id} className="flex gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-stone-400" />
          <span className={it.done ? 'text-stone-400 line-through' : ''}>{it.text}</span>
        </li>
      ))}
    </ul>
  )
}

const DAY_NAMES = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' }

function SelfCare({ items }) {
  const today = todayKey()
  // One card per day, listing everything for that day.
  const days = DAYS.filter((d) => items.some((it) => it.day === d))
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-4">
      <h4 className="mb-3 text-sm font-semibold text-violet-900">✨ Self-care</h4>
      <ul className="grid gap-2 sm:grid-cols-3">
        {days.map((day) => {
          const isToday = day === today
          const texts = items.filter((it) => it.day === day).map((it) => it.text)
          return (
            <li
              key={day}
              className={`rounded-lg border bg-white px-3 py-2.5 ${isToday ? 'border-violet-500 ring-2 ring-violet-300' : 'border-violet-100'}`}
            >
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-violet-600">
                {DAY_NAMES[day] || day}
                {isToday && <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] text-white">Today</span>}
              </div>
              {texts.length === 1 ? (
                <div className="mt-0.5 text-sm font-medium text-stone-800">{texts[0]}</div>
              ) : (
                <ul className="mt-1 space-y-0.5">
                  {texts.map((t) => (
                    <li key={t} className="flex gap-1.5 text-sm font-medium text-stone-800">
                      <span className="text-violet-400">•</span>
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
