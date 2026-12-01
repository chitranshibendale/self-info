// Body profile with numbers worked out from weight, height, age and sex.
// BMR uses the Mifflin-St Jeor formula; daily calories = BMR x activity factor.

const round = (n) => Math.round(n)
const fmt = (n) => new Intl.NumberFormat('en-IN').format(round(n))

function bmiCategory(bmi) {
  if (bmi < 18.5) return { label: 'Underweight', cls: 'bg-amber-100 text-amber-800' }
  if (bmi < 25) return { label: 'Healthy range', cls: 'bg-emerald-100 text-emerald-700' }
  if (bmi < 30) return { label: 'Overweight', cls: 'bg-amber-100 text-amber-800' }
  return { label: 'Obese', cls: 'bg-rose-100 text-rose-700' }
}

export default function BodyProfile({ profile }) {
  const { weightKg, heightFt, heightIn, age, sex, activity, targetKcal } = profile
  const heightCm = (heightFt * 12 + heightIn) * 2.54
  const bmi = weightKg / (heightCm / 100) ** 2
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (sex === 'female' ? -161 : 5)
  const daily = bmr * (activity?.factor || 1.2)
  const cat = bmiCategory(bmi)

  const basics = [
    { label: 'Weight', value: `${weightKg} kg` },
    { label: 'Height', value: `${heightFt}′${heightIn}″`, note: `${round(heightCm)} cm` },
    { label: 'Age', value: `${age} years` },
    { label: 'Gender', value: sex === 'female' ? 'Woman' : 'Man' },
  ]

  return (
    <div className="space-y-4">
      {targetKcal && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-white shadow-sm">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wide text-amber-100">My daily calorie target</div>
            <div className="text-2xl font-black">{fmt(targetKcal)} kcal/day</div>
          </div>
          <div className="text-sm font-medium text-amber-50">≈ {fmt(daily - targetKcal)} kcal below maintenance</div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {basics.map((b) => (
          <div key={b.label} className="rounded-xl bg-stone-50 px-3 py-3">
            <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">{b.label}</div>
            <div className="text-xl font-bold text-stone-900">{b.value}</div>
            {b.note && <div className="text-xs text-stone-500">{b.note}</div>}
          </div>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-stone-200 px-3 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">BMI</div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-stone-900">{bmi.toFixed(1)}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${cat.cls}`}>{cat.label}</span>
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 px-3 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-stone-500">Calories at rest (BMR)</div>
          <div className="text-xl font-bold text-stone-900">{fmt(bmr)} kcal/day</div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wide text-emerald-700">Daily calories to maintain weight</div>
          <div className="text-xl font-bold text-emerald-800">≈ {fmt(daily)} kcal/day</div>
          {activity?.label && <div className="text-xs text-emerald-700">{activity.label}</div>}
        </div>
      </div>
    </div>
  )
}
