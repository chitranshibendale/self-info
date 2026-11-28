import { useState } from 'react'

const WORDS = ['Discipline', 'Consistency', 'Hard Work']

const LINES = [
  'Discipline is choosing what you want most over what you want right now.',
  'Small steps every day beat big plans someday.',
  'You don’t need motivation. You need a routine you don’t break.',
  'The days you don’t feel like it are the days that count the most.',
  'One DSA question a day is 365 questions a year. Show up.',
  'Consistency turns ordinary effort into extraordinary results.',
  'Your future self is watching what you do today.',
  'Hard work is quiet now and loud later.',
  'Don’t wait to be ready. Start, and get ready on the way.',
  'Excuses don’t build careers. Hours do.',
  'Win the morning, win the day.',
  'Progress, not perfection. Just don’t miss twice.',
  'Comfort is the enemy of growth. Pick growth.',
  'Every rep, every page, every reel adds up.',
  'Be stubborn about your goals and flexible about your methods.',
  'Dream big, start small, act now.',
  'Tired is temporary. Regret is permanent.',
  'The plan works only if you work the plan.',
]

// Same line all day, a new one tomorrow.
const dayIndex = () => {
  const d = new Date()
  return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86_400_000) % LINES.length
}

export default function Motivation() {
  const [i, setI] = useState(dayIndex)

  return (
    <section
      onClick={() => setI((n) => (n + 1) % LINES.length)}
      title="Tap for another line"
      className="relative mb-6 cursor-pointer select-none overflow-hidden rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900 p-5 text-white shadow-md sm:p-7"
    >
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 left-1/3 h-40 w-40 rounded-full bg-rose-400/10 blur-2xl" />

      <div className="relative flex flex-wrap items-center gap-x-3 gap-y-2">
        {WORDS.map((w, k) => (
          <span key={w} className="flex items-center gap-3">
            <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-orange-300 bg-clip-text text-2xl font-black uppercase tracking-tight text-transparent sm:text-4xl">
              {w}
            </span>
            {k < WORDS.length - 1 && <span className="text-xl text-amber-400/60 sm:text-2xl">•</span>}
          </span>
        ))}
      </div>

      <p key={i} className="relative mt-3 text-base font-medium leading-snug text-stone-100 sm:text-lg">
        “{LINES[i]}”
      </p>
    </section>
  )
}
