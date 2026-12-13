import { useState } from 'react'

// Weekly meal plan shown one day at a time, with Previous / Next and day tabs.
// Palette: sage #A9AF91, light sage #D5DAC9, warm beige #D5C2AB, ivory cream #F3E7D7.
const C = { sage: '#A9AF91', lightSage: '#D5DAC9', beige: '#D5C2AB', ivory: '#F3E7D7', ink: '#3D4433' }

const fmt = (n) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 }).format(n)
const round1 = (n) => Math.round(n * 10) / 10

const sum = (items, key) => round1(items.reduce((n, it) => n + (it[key] || 0), 0))
const mealTotals = (meal) => ({ protein: sum(meal.items, 'protein'), kcal: sum(meal.items, 'kcal'), fibre: sum(meal.items, 'fibre') })
const dayTotals = (day) => {
  const m = day.meals.map(mealTotals)
  return { protein: sum(m, 'protein'), kcal: sum(m, 'kcal'), fibre: sum(m, 'fibre') }
}

const inRange = (v, r) => r && v >= r[0] && v <= r[1]
const range = (r, unit) => (r ? `${fmt(r[0])}–${fmt(r[1])} ${unit}` : '')

const localIso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

function openCard(id) {
  const el = document.getElementById(`entry-${id}`)
  if (!el) return
  el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  el.classList.add('ring-4', 'ring-amber-400')
  setTimeout(() => el.classList.remove('ring-4', 'ring-amber-400'), 1800)
}

export default function MealPlan({ days = [], targets, notes = [] }) {
  const todayIso = localIso()
  const todayIdx = days.findIndex((d) => d.iso === todayIso)
  const [idx, setIdx] = useState(todayIdx >= 0 ? todayIdx : 0)
  const day = days[idx]
  if (!day) return null
  const totals = dayTotals(day)
  const week = days.map(dayTotals)
  const weekKcal = sum(week, 'kcal')
  const weekProtein = sum(week, 'protein')

  return (
    <div className="space-y-3" style={{ color: C.ink }}>
      {/* Day picker */}
      <div className="flex items-center gap-2">
        <NavButton label="‹" title="Previous day" disabled={idx === 0} onClick={() => setIdx(idx - 1)} />
        <div className="grid flex-1 grid-cols-7 gap-1">
          {days.map((d, i) => (
            <button
              key={d.key}
              type="button"
              onClick={() => setIdx(i)}
              aria-current={i === idx ? 'true' : undefined}
              className={`rounded-lg py-1.5 text-center text-xs font-semibold leading-tight transition-colors ${i === idx ? 'scale-105 shadow-md ring-2 ring-[#3D4433]/50' : ''}`}
              style={i === idx ? { background: C.sage, color: '#fff' } : { background: i === todayIdx ? C.beige : C.lightSage }}
            >
              {d.key}
              <div className="text-[10px] font-normal opacity-80">{d.short.split(' ')[0]}</div>
            </button>
          ))}
        </div>
        <NavButton label="›" title="Next day" disabled={idx === days.length - 1} onClick={() => setIdx(idx + 1)} />
      </div>

      {/* Day header */}
      <div className="rounded-2xl p-4" style={{ background: C.lightSage }}>
        <div>
          <h4 className="text-lg font-bold">
            {day.date}
            {idx === todayIdx && (
              <span className="ml-2 rounded-full px-2 py-0.5 align-middle text-[10px] font-semibold uppercase text-white" style={{ background: C.sage }}>
                Today
              </span>
            )}
          </h4>
        </div>
        <p className="mt-1 text-sm">
          <span className="font-semibold">🎯 Focus:</span> {day.focus}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Stat label="Calories" value={`${fmt(totals.kcal)} kcal`} sub={range(targets?.kcal, 'kcal')} ok={inRange(totals.kcal, targets?.kcal)} />
          <Stat label="Protein" value={`${fmt(totals.protein)} g`} sub={range(targets?.protein, 'g')} ok={inRange(totals.protein, targets?.protein)} />
          <Stat label="Fibre (est.)" value={`${fmt(totals.fibre)} g`} sub={range(targets?.fibre, 'g')} ok={inRange(totals.fibre, targets?.fibre)} />
        </div>
      </div>

      {/* Meals */}
      {day.meals.map((meal) => {
        const t = mealTotals(meal)
        return (
          <section key={meal.label} className="rounded-2xl border p-4" style={{ background: C.ivory, borderColor: C.beige }}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 border-b pb-2" style={{ borderColor: C.beige }}>
              <h5 className="font-semibold">
                {meal.label} <span className="font-normal opacity-70">· {meal.time}</span>
              </h5>
              <span className="text-sm font-bold">
                {fmt(t.protein)} g protein · {fmt(t.kcal)} kcal
              </span>
            </div>
            <ul className="mt-2 space-y-2 text-sm leading-snug">
              {meal.items.map((it) => (
                <Item key={it.item} it={it} />
              ))}
            </ul>
          </section>
        )
      })}

      {/* Weekly summary */}
      <div className="rounded-2xl p-4" style={{ background: C.beige }}>
        <h5 className="mb-2 text-sm font-semibold">📊 Weekly nutrition summary</h5>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Weekly protein" value={`${fmt(weekProtein)} g`} />
          <Stat label="Daily average" value={`${fmt(round1(weekProtein / days.length))} g`} />
          <Stat label="Weekly calories" value={`${fmt(weekKcal)} kcal`} />
          <Stat label="Daily average" value={`${fmt(Math.round(weekKcal / days.length))} kcal`} />
        </div>
        <div className="mt-2 overflow-x-auto rounded-lg bg-white/60">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="opacity-70">
                <th className="px-2 py-1.5 font-semibold">Day</th>
                <th className="px-2 py-1.5 font-semibold">Calories</th>
                <th className="px-2 py-1.5 font-semibold">Protein</th>
                <th className="px-2 py-1.5 font-semibold">Fibre (est.)</th>
              </tr>
            </thead>
            <tbody>
              {days.map((d, i) => (
                <tr key={d.key} onClick={() => setIdx(i)} className="cursor-pointer border-t border-black/5 hover:bg-white/60" style={i === idx ? { fontWeight: 700 } : undefined}>
                  <td className="px-2 py-1.5">
                    {d.key}, {d.short}
                  </td>
                  <td className="px-2 py-1.5">{fmt(week[i].kcal)} kcal</td>
                  <td className="px-2 py-1.5">{fmt(week[i].protein)} g</td>
                  <td className="px-2 py-1.5">{fmt(week[i].fibre)} g</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {notes.length > 0 && (
        <ul className="space-y-1 text-xs opacity-80">
          {notes.map((n) => (
            <li key={n} className="flex gap-1.5">
              <span>•</span>
              <span>{n}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function NavButton({ label, title, disabled, onClick }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onClick={onClick}
      className="h-10 w-10 shrink-0 rounded-full text-xl font-bold text-white disabled:opacity-30"
      style={{ background: C.sage }}
    >
      {label}
    </button>
  )
}

function Stat({ label, value, sub, ok }) {
  return (
    <div className="rounded-xl bg-white/70 px-2.5 py-2 sm:px-3">
      <div className="text-[10px] font-semibold uppercase tracking-wide opacity-70">{label}</div>
      <div className="text-sm font-bold sm:text-base" style={ok ? { color: '#4F6B3A' } : undefined}>
        {value}
      </div>
      {sub && <div className="text-[10px] leading-tight opacity-70">Target {sub}</div>}
    </div>
  )
}

function Item({ it }) {
  const extra = [...(it.nutrients || []), it.protein ? `${fmt(it.protein)} g protein` : null, `${fmt(it.kcal)} kcal`].filter(Boolean)
  return (
    <li className="flex gap-2">
      <span className="opacity-50">•</span>
      <div className="min-w-0">
        {it.ref ? (
          <a
            href={`#entry-${it.ref}`}
            onClick={(e) => {
              e.preventDefault()
              openCard(it.ref)
            }}
            className="font-semibold underline decoration-dotted underline-offset-2"
            title="Open the recipe"
          >
            {it.item} ↗
          </a>
        ) : (
          <span className="font-semibold">{it.item}</span>
        )}{' '}
        <span className="opacity-75">({extra.join(', ')})</span>
        {it.parts?.length > 0 && (
          <ul className="mt-1 space-y-0.5 border-l-2 pl-3 text-xs opacity-80" style={{ borderColor: C.sage }}>
            {it.parts.map((p) => (
              <li key={p.item}>
                {p.detail ? (
                  <>
                    {p.item} ({p.detail})
                  </>
                ) : (
                  <>
                    {p.item} · {p.protein ? `${fmt(p.protein)} g protein · ` : ''}
                    {fmt(p.kcal)} kcal
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  )
}
