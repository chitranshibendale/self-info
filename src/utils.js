// Shared constants and helpers. All content lives in data.js.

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
  mealplan: { label: 'Meal plan', icon: '🍽️' },
  care: { label: 'Self-care tracker', icon: '💅' },
  dates: { label: 'Date log', icon: '📅' },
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

// Total = sum of the breakdown lines if given, otherwise `total`.
export const moneyTotal = (e) =>
  e.breakdown?.length ? e.breakdown.reduce((s, b) => s + (Number(b.amount) || 0), 0) : Number(e.total) || 0

export const moneyRemaining = (e) => moneyTotal(e) - (e.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0)
