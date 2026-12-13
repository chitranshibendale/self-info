import { useEffect, useState } from 'react'
import { DAYS, todayKey } from '../utils'

// Soft colours picked by activity name, so the same activity always gets the same colour.
const TONES = [
  'bg-rose-50 text-rose-800 border-rose-200',
  'bg-amber-50 text-amber-800 border-amber-200',
  'bg-emerald-50 text-emerald-800 border-emerald-200',
  'bg-sky-50 text-sky-800 border-sky-200',
  'bg-violet-50 text-violet-800 border-violet-200',
  'bg-lime-50 text-lime-800 border-lime-200',
  'bg-cyan-50 text-cyan-800 border-cyan-200',
  'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200',
  'bg-orange-50 text-orange-800 border-orange-200',
]
const toneFor = (text) => {
  const t = text.trim().toLowerCase()
  if (t === 'sleep') return 'bg-indigo-100 text-indigo-800 border-indigo-200'
  let h = 0
  for (const c of t) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]
}

const fmtNum = (n) => new Intl.NumberFormat('en-IN').format(n)

// Optional colour themes. 'sage': sage green, warm beige and ivory cream.
const THEMES = {
  sage: {
    cell: 'bg-[#FBF8F0] text-[#3E4A3A] border-[#CBD5BF]',
    accent: 'bg-[#EFE6D4] text-[#5A4930] border-[#DDCDAF]', // rows marked accent: true, e.g. Focus
    head: 'bg-[#E4EBDA] text-[#4A5A43]',
    today: 'bg-[#5E7354] text-white',
    foot: 'bg-[#F4EEE2] text-[#4A5A43]',
  },
}
const cellTone = (theme, slot, text) => (theme ? (slot.accent ? theme.accent : theme.cell) : toneFor(text))

// A cell is either plain text, or { text, details: [{ item, qty, protein, kcal }] }.
const cellText = (v) => (typeof v === 'string' ? v : v?.text || '').trim()
const cellDetails = (v) => (typeof v === 'object' && v?.details) || []
// Text used for colour and for joining equal cells; falls back to the item names.
const cellKey = (v) => cellText(v) || cellDetails(v).map((d) => d.item).join(' + ')

// Scroll to a recipe card on the same page and flash it briefly.
function openCard(id) {
  const el = document.getElementById(`entry-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  el.classList.add('ring-4', 'ring-amber-400')
  setTimeout(() => el.classList.remove('ring-4', 'ring-amber-400'), 1800)
}

function Details({ details, className = '' }) {
  if (!details.length) return null
  return (
    <ul className={`space-y-0.5 text-left leading-snug ${className}`}>
      {details.map((d) => {
        const extra = [
          d.qty != null && `Qty ${d.qty}`,
          ...(d.nutrients || []),
          d.protein != null && !(d.nutrients && d.protein === 0) && (d.nutrients ? `${d.protein} g protein` : `Protein ${d.protein} g`),
          d.kcal != null && `${d.kcal} kcal`,
        ].filter(Boolean)
        return (
          <li key={d.item} className="flex gap-1.5">
            <span className="opacity-60">•</span>
            <span>
              {d.ref ? (
                <a
                  href={`#entry-${d.ref}`}
                  onClick={(e) => {
                    e.preventDefault()
                    openCard(d.ref)
                  }}
                  className="font-semibold underline decoration-dotted underline-offset-2 hover:decoration-solid"
                  title="Open the recipe"
                >
                  {d.item} ↗
                </a>
              ) : (
                d.item
              )}
              {extra.length > 0 && <span className="opacity-75"> ({extra.join(', ')})</span>}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

// Total for one meal (one cell): shown under its items.
function MealTotal({ details, className = '' }) {
  const withProtein = details.filter((d) => d.protein != null)
  const withKcal = details.filter((d) => d.kcal != null)
  if (!withProtein.length && !withKcal.length) return null
  const protein = Math.round(withProtein.reduce((n, d) => n + d.protein, 0) * 10) / 10
  const kcal = withKcal.reduce((n, d) => n + d.kcal, 0)
  const parts = [withProtein.length && `${protein} g protein`, withKcal.length && `${fmtNum(kcal)} kcal`].filter(Boolean)
  return <div className={`mt-1.5 border-t border-current/20 pt-1 text-left font-semibold ${className}`}>Total: {parts.join(' · ')}</div>
}

// Totals for one day from the detailed cells.
function dayTotals(slots, day) {
  let protein = 0
  let kcal = 0
  let hasProtein = false
  let hasKcal = false
  for (const s of slots)
    for (const d of cellDetails(s.days?.[day])) {
      if (d.protein != null) (protein += d.protein), (hasProtein = true)
      if (d.kcal != null) (kcal += d.kcal), (hasKcal = true)
    }
  return { protein: hasProtein ? Math.round(protein * 10) / 10 : null, kcal: hasKcal ? kcal : null }
}


// A target can be a number (80) or a range ([80, 100]).
const proteinTarget = (t) => (Array.isArray(t) ? `${t[0]}–${t[1]}` : t)
const kcalTarget = (t) => (Array.isArray(t) ? `${fmtNum(t[0])}–${fmtNum(t[1])}` : fmtNum(t))
const proteinTone = (value, t) => {
  if (value == null || t == null) return ''
  const [min, max] = Array.isArray(t) ? t : [t, Infinity]
  return value >= min && value <= max ? 'text-emerald-600' : ''
}

function Achieved({ totals, targets }) {
  return (
    <div className="space-y-0.5 text-[11px] leading-snug">
      {/* Calories show only once the day's items have kcal numbers. */}
      {totals.kcal != null && (
        <div>
          <span className="font-semibold">{fmtNum(totals.kcal)}</span>
          {targets?.kcal && <span className="opacity-70"> / {kcalTarget(targets.kcal)} kcal</span>}
        </div>
      )}
      <div>
        <span className={`font-semibold ${proteinTone(totals.protein, targets?.protein)}`}>
          {totals.protein != null ? `${totals.protein} g` : '—'}
        </span>
        {targets?.protein && <span className="opacity-70"> / {proteinTarget(targets.protein)} g protein</span>}
      </div>
    </div>
  )
}

export const fmtTime = (hhmm) => {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const ap = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return m ? `${h12}:${String(m).padStart(2, '0')} ${ap}` : `${h12} ${ap}`
}

const toMin = (hhmm) => {
  const [h, m] = (hhmm || '0:0').split(':').map(Number)
  return h * 60 + m
}

// True if `now` (minutes) falls inside a slot. Handles slots past midnight, like 10 PM–6 AM.
const inSlot = (slot, now) => {
  if (!slot.start || !slot.end) return false // e.g. the Self-care row has no fixed time
  const s = toMin(slot.start)
  const e = toMin(slot.end)
  return s < e ? now >= s && now < e : now >= s || now < e
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])
  return now
}

export function currentActivity(slots, date = new Date()) {
  const mins = date.getHours() * 60 + date.getMinutes()
  const day = DAYS[(date.getDay() + 6) % 7]
  const slot = slots.find((s) => inSlot(s, mins))
  return slot ? { slot, text: cellText(slot.days?.[day]) } : null
}

// dates (optional) puts a date under each day name, e.g. { Mon: '14 Dec', … }.
export default function Timetable({ slots, rowHeader = 'Time', emptyText = 'Free', targets, dates, theme: themeName }) {
  const theme = THEMES[themeName]
  const now = useNow()
  const today = todayKey()
  const mins = now.getHours() * 60 + now.getMinutes()
  const nowSlotId = slots.find((s) => inSlot(s, mins))?.id
  const current = currentActivity(slots, now)

  // Merge a cell into the one above when the activity is the same (e.g. Sat 7–10 PM reels).
  const span = slots.map(() => ({}))
  for (const d of DAYS) {
    let top = 0
    for (let i = 0; i < slots.length; i++) {
      const text = cellKey(slots[i].days?.[d])
      const above = i > 0 ? cellKey(slots[i - 1].days?.[d]) : null
      if (i > 0 && text && text === above) {
        span[top][d] += 1
        span[i][d] = 0
      } else {
        span[i][d] = 1
        top = i
      }
    }
  }

  return (
    <div className="space-y-3">
      {current?.text && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm text-white">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="text-stone-300">Right now:</span>
          <strong>{current.text}</strong>
          <span className="text-stone-400">
            ({fmtTime(current.slot.start)} – {fmtTime(current.slot.end)})
          </span>
        </div>
      )}
      <DayView slots={slots} today={today} nowSlotId={nowSlotId} emptyText={emptyText} targets={targets} dates={dates} theme={theme} />
      <div className="hidden overflow-x-auto rounded-xl border border-stone-200 sm:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className={theme ? theme.head : 'bg-stone-50'}>
              <th className={`w-28 border-b border-stone-200 px-3 py-2 text-left text-xs font-medium uppercase tracking-wide ${theme ? '' : 'text-stone-500'}`}>{rowHeader}</th>
              {DAYS.map((d) => (
                <th
                  key={d}
                  className={`border-b border-stone-200 px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide ${
                    d === today ? (theme ? theme.today : 'bg-stone-900 text-white') : theme ? '' : 'text-stone-600'
                  }`}
                >
                  {d}
                  {d === today && <span className="ml-1 font-normal normal-case opacity-70">· today</span>}
                  {dates?.[d] && <div className="font-normal normal-case opacity-70">{dates[d]}</div>}
                  {targets && <DayTotal totals={dayTotals(slots, d)} className="mt-0.5 normal-case" />}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slots.map((slot, i) => (
              <tr key={slot.id} className={slot.id === nowSlotId ? 'bg-emerald-50/50' : ''}>
                <td className="whitespace-nowrap border-b border-stone-100 px-3 py-2 align-top text-xs font-medium text-stone-600">
                  {slot.label ? <span className="font-semibold text-stone-800">{slot.label}</span> : `${fmtTime(slot.start)} – ${fmtTime(slot.end)}`}
                  {slot.id === nowSlotId && <div className="mt-0.5 text-[10px] font-semibold uppercase text-emerald-600">● now</div>}
                </td>
                {DAYS.map((d) => {
                  const rs = span[i][d]
                  if (rs === 0) return null
                  const label = cellText(slot.days?.[d])
                  const details = cellDetails(slot.days?.[d])
                  const text = cellKey(slot.days?.[d])
                  const isNow = d === today && slot.id === nowSlotId
                  return (
                    <td key={d} rowSpan={rs} className="border-b border-stone-100 p-1 align-top">
                      {text ? (
                        <div
                          className={`flex h-full min-h-10 flex-col items-center justify-center rounded-lg border px-2 py-1.5 text-center text-xs font-medium leading-tight ${cellTone(theme, slot, text)} ${
                            isNow ? 'ring-2 ring-emerald-500 ring-offset-1' : ''
                          } ${d === today ? '' : 'opacity-90'}`}
                          style={rs > 1 ? { minHeight: `${rs * 2.75}rem` } : undefined}
                        >
                          {label}
                          <Details details={details} className={label ? 'mt-1 text-[11px] font-normal' : 'w-full'} />
                          <MealTotal details={details} className="w-full text-[11px]" />
                        </div>
                      ) : (
                        <div className="min-h-10 rounded-lg text-center text-xs text-stone-300">—</div>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
          {targets && (
            <tfoot>
              <tr className={theme ? theme.foot : 'bg-stone-50'}>
                <td className="px-3 py-2 align-top text-xs font-semibold">📊 Achieved</td>
                {DAYS.map((d) => (
                  <td key={d} className={`px-2 py-2 text-center align-top ${d === today ? 'text-stone-900' : 'text-stone-600'}`}>
                    <Achieved totals={dayTotals(slots, d)} targets={targets} />
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {targets && <WeekSummary slots={slots} theme={theme} />}
    </div>
  )
}

// Day's calories and protein, shown at the top of each day.
function DayTotal({ totals, className = '' }) {
  const parts = [totals.kcal != null && `${fmtNum(totals.kcal)} kcal`, totals.protein != null && `${totals.protein} g protein`].filter(Boolean)
  if (!parts.length) return null
  return <div className={`text-[10px] font-bold leading-tight ${className}`}>{parts.join(' · ')}</div>
}

// Whole-week totals and daily averages, under the table.
function WeekSummary({ slots, theme }) {
  const days = DAYS.map((d) => dayTotals(slots, d))
  const kcal = days.reduce((n, t) => n + (t.kcal || 0), 0)
  const protein = Math.round(days.reduce((n, t) => n + (t.protein || 0), 0) * 10) / 10
  if (!kcal && !protein) return null
  const avg = (n) => Math.round((n / DAYS.length) * 10) / 10
  const tiles = [
    kcal > 0 && ['Weekly calories', `${fmtNum(kcal)} kcal`],
    kcal > 0 && ['Daily average', `${fmtNum(Math.round(kcal / DAYS.length))} kcal`],
    protein > 0 && ['Weekly protein', `${protein} g`],
    protein > 0 && ['Daily average', `${avg(protein)} g`],
  ].filter(Boolean)
  return (
    <div className={`grid grid-cols-2 gap-2 rounded-xl p-3 sm:grid-cols-4 ${theme ? theme.foot : 'bg-stone-50 text-stone-700'}`}>
      {tiles.map(([label, value], i) => (
        <div key={i} className="rounded-lg bg-white/70 px-3 py-2">
          <div className="text-[10px] font-semibold uppercase tracking-wide opacity-70">{label}</div>
          <div className="text-base font-bold">{value}</div>
        </div>
      ))}
    </div>
  )
}

// Phone layout: pick a day, see that day's schedule as a list.
function DayView({ slots, today, nowSlotId, emptyText, targets, dates, theme }) {
  const [day, setDay] = useState(today)
  // Join back-to-back slots with the same activity (e.g. Sat 7–10 PM reels).
  const items = []
  for (const s of slots) {
    const text = cellKey(s.days?.[day])
    const prev = items[items.length - 1]
    if (s.label) {
      // Named rows (e.g. meals) always show, even when nothing is planned yet.
      items.push({ text, title: cellText(s.days?.[day]), details: cellDetails(s.days?.[day]), label: s.label, ids: [s.id], slot: s })
      continue
    }
    if (prev && !prev.label && text && prev.text === text) {
      prev.end = s.end
      prev.ids.push(s.id)
    } else items.push({ text, start: s.start, end: s.end, ids: [s.id] })
  }

  return (
    <div className="sm:hidden">
      <div className="mb-3 grid grid-cols-7 gap-1">
        {DAYS.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDay(d)}
            className={`rounded-lg py-2 text-xs font-semibold ${
              d === day ? (theme ? theme.today : 'bg-stone-900 text-white') : d === today ? 'bg-stone-200 text-stone-900' : theme ? theme.head : 'bg-stone-100 text-stone-600'
            }`}
          >
            {d}
            {dates?.[d] && <div className="text-[10px] font-normal opacity-70">{dates[d].split(' ')[0]}</div>}
          </button>
        ))}
      </div>
      {targets && dates?.[day] && (
        <div className={`mb-2 flex items-center justify-between rounded-lg px-3 py-2 text-xs ${theme ? theme.head : 'bg-stone-100 text-stone-700'}`}>
          <span className="font-semibold">{day}, {dates[day]}</span>
          <DayTotal totals={dayTotals(slots, day)} className="text-xs" />
        </div>
      )}
      <ol className="space-y-1.5">
        {items.map((it, i) => {
          const isNow = day === today && it.ids.includes(nowSlotId)
          return (
            <li key={i} className="flex items-stretch gap-3">
              <div className="w-20 shrink-0 pt-2 text-right text-xs font-medium leading-tight text-stone-500">
                {it.label ? (
                  <span className="font-semibold text-stone-800">{it.label}</span>
                ) : (
                  <>
                    {fmtTime(it.start)}
                    <div className="text-stone-400">{fmtTime(it.end)}</div>
                  </>
                )}
              </div>
              <div
                className={`flex flex-1 items-center rounded-lg border px-3 py-2.5 text-sm font-medium ${
                  it.text ? (it.slot ? cellTone(theme, it.slot, it.text) : toneFor(it.text)) : 'border-dashed border-stone-200 text-stone-400'
                } ${isNow ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
              >
                <span className="flex-1">
                  {it.details?.length ? it.title : it.text || emptyText}
                  <Details details={it.details || []} className={it.title ? 'mt-1 text-xs font-normal' : ''} />
                  <MealTotal details={it.details || []} className="text-xs" />
                </span>
                {isNow && <span className="text-[10px] font-bold uppercase text-emerald-700">● Now</span>}
              </div>
            </li>
          )
        })}
      </ol>
      {targets && (
        <div className={`mt-2 mb-3 flex items-center gap-3 rounded-lg px-3 py-2.5 ${theme ? theme.foot : 'bg-stone-50'}`}>
          <span className="w-20 shrink-0 text-right text-xs font-semibold">📊 Achieved</span>
          <Achieved totals={dayTotals(slots, day)} targets={targets} />
        </div>
      )}
    </div>
  )
}
