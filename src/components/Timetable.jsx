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
  return slot ? { slot, text: slot.days?.[day] || '' } : null
}

export default function Timetable({ slots, rowHeader = 'Time', emptyText = 'Free' }) {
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
      const text = (slots[i].days?.[d] || '').trim()
      const above = i > 0 ? (slots[i - 1].days?.[d] || '').trim() : null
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
      <DayView slots={slots} today={today} nowSlotId={nowSlotId} emptyText={emptyText} />
      <div className="hidden overflow-x-auto rounded-xl border border-stone-200 sm:block">
        <table className="w-full min-w-[760px] border-collapse text-sm">
          <thead>
            <tr className="bg-stone-50">
              <th className="w-28 border-b border-stone-200 px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-stone-500">{rowHeader}</th>
              {DAYS.map((d) => (
                <th
                  key={d}
                  className={`border-b border-stone-200 px-2 py-2 text-center text-xs font-semibold uppercase tracking-wide ${
                    d === today ? 'bg-stone-900 text-white' : 'text-stone-600'
                  }`}
                >
                  {d}
                  {d === today && <span className="ml-1 font-normal normal-case opacity-70">· today</span>}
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
                  const text = (slot.days?.[d] || '').trim()
                  const isNow = d === today && slot.id === nowSlotId
                  return (
                    <td key={d} rowSpan={rs} className="border-b border-stone-100 p-1 align-top">
                      {text ? (
                        <div
                          className={`flex h-full min-h-10 items-center justify-center rounded-lg border px-2 py-1.5 text-center text-xs font-medium leading-tight ${toneFor(text)} ${
                            isNow ? 'ring-2 ring-emerald-500 ring-offset-1' : ''
                          } ${d === today ? '' : 'opacity-90'}`}
                          style={rs > 1 ? { minHeight: `${rs * 2.75}rem` } : undefined}
                        >
                          {text}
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
        </table>
      </div>
    </div>
  )
}

// Phone layout: pick a day, see that day's schedule as a list.
function DayView({ slots, today, nowSlotId, emptyText }) {
  const [day, setDay] = useState(today)
  // Join back-to-back slots with the same activity (e.g. Sat 7–10 PM reels).
  const items = []
  for (const s of slots) {
    const text = (s.days?.[day] || '').trim()
    const prev = items[items.length - 1]
    if (s.label) {
      // Named rows (e.g. meals) always show, even when nothing is planned yet.
      items.push({ text, label: s.label, ids: [s.id] })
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
              d === day ? 'bg-stone-900 text-white' : d === today ? 'bg-stone-200 text-stone-900' : 'bg-stone-100 text-stone-600'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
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
                  it.text ? toneFor(it.text) : 'border-dashed border-stone-200 text-stone-400'
                } ${isNow ? 'ring-2 ring-emerald-500 ring-offset-1' : ''}`}
              >
                <span className="flex-1">{it.text || emptyText}</span>
                {isNow && <span className="text-[10px] font-bold uppercase text-emerald-700">● Now</span>}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
