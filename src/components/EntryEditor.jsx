import { useState } from 'react'
import Modal from './Modal'
import { DAYS, ENTRY_TYPES, PLAN_STATUS, formatINR, moneyRemaining, today, uid } from '../storage'

const input =
  'w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200'
const label = 'mb-1 block text-xs font-medium uppercase tracking-wide text-stone-500'

export default function EntryEditor({ entry, sections, onSave, onDelete, onClose }) {
  const isNew = !entry.createdAt
  const [e, setE] = useState({ ...entry, tagsText: (entry.tags || []).join(', ') })
  const set = (patch) => setE((prev) => ({ ...prev, ...patch }))

  const [pay, setPay] = useState({ amount: '', date: today(), note: '' })

  const addPayment = () => {
    if (!Number(pay.amount)) return
    set({ payments: [...(e.payments || []), { id: uid(), ...pay, amount: Number(pay.amount) }] })
    setPay({ ...pay, amount: '', note: '' })
  }

  const submit = (ev) => {
    ev.preventDefault()
    const { tagsText, ...rest } = e
    const tags = tagsText
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean)
    onSave({ ...rest, tags, title: rest.title.trim() || 'Untitled' })
  }

  return (
    <Modal title={isNew ? 'New entry' : 'Edit entry'} onClose={onClose} wide={e.type === 'timetable'}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {Object.entries(ENTRY_TYPES).map(([k, t]) => (
            <button
              type="button"
              key={k}
              onClick={() => set({ type: k })}
              className={`rounded-full border px-3 py-1.5 text-sm transition ${
                e.type === k ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-300 text-stone-700 hover:bg-stone-100'
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <span className={label}>Title</span>
            <input autoFocus className={input} value={e.title} onChange={(ev) => set({ title: ev.target.value })} placeholder="e.g. Glycolic acid" />
          </div>
          <div>
            <span className={label}>Section</span>
            <select className={input} value={e.sectionId} onChange={(ev) => set({ sectionId: ev.target.value })}>
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.emoji} {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {e.type === 'money' && (
          <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-50 p-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <span className={label}>Person</span>
                <input className={input} value={e.person || ''} onChange={(ev) => set({ person: ev.target.value })} placeholder="Name" />
              </div>
              <div>
                <span className={label}>Direction</span>
                <select className={input} value={e.direction || 'owedToMe'} onChange={(ev) => set({ direction: ev.target.value })}>
                  <option value="owedToMe">They owe me</option>
                  <option value="iOwe">I owe them</option>
                </select>
              </div>
              <div>
                <span className={label}>Total amount (₹)</span>
                <input type="number" min="0" className={input} value={e.total ?? ''} onChange={(ev) => set({ total: ev.target.value })} />
              </div>
            </div>

            <div>
              <span className={label}>Payments received / made</span>
              {(e.payments || []).length === 0 && <p className="text-sm text-stone-400">No payments yet.</p>}
              <ul className="divide-y divide-stone-200">
                {(e.payments || []).map((p) => (
                  <li key={p.id} className="flex items-center justify-between gap-2 py-1.5 text-sm">
                    <span className="font-medium">{formatINR(p.amount)}</span>
                    <span className="text-stone-500">{p.date}</span>
                    <span className="flex-1 truncate text-stone-500">{p.note}</span>
                    <button
                      type="button"
                      onClick={() => set({ payments: e.payments.filter((x) => x.id !== p.id) })}
                      className="text-stone-400 hover:text-rose-600"
                      title="Remove payment"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <input type="number" min="0" placeholder="Amount" className={`${input} w-28 flex-none`} value={pay.amount} onChange={(ev) => setPay({ ...pay, amount: ev.target.value })} />
                <input type="date" className={`${input} w-40 flex-none`} value={pay.date} onChange={(ev) => setPay({ ...pay, date: ev.target.value })} />
                <input placeholder="Note (optional)" className={`${input} min-w-32 flex-1`} value={pay.note} onChange={(ev) => setPay({ ...pay, note: ev.target.value })} />
                <button type="button" onClick={addPayment} className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                  + Add
                </button>
              </div>
              <p className="mt-3 text-sm">
                Remaining: <strong>{formatINR(moneyRemaining(e))}</strong>
              </p>
            </div>
          </div>
        )}

        {e.type === 'plan' && (
          <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-4 sm:grid-cols-3">
            <div>
              <span className={label}>When</span>
              <input className={input} value={e.when || ''} onChange={(ev) => set({ when: ev.target.value })} placeholder="e.g. After home is completed" />
            </div>
            <div>
              <span className={label}>Status</span>
              <select className={input} value={e.status || 'planned'} onChange={(ev) => set({ status: ev.target.value })}>
                {Object.entries(PLAN_STATUS).map(([k, s]) => (
                  <option key={k} value={k}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className={label}>Amount (₹, optional)</span>
              <input type="number" min="0" className={input} value={e.amount ?? ''} onChange={(ev) => set({ amount: ev.target.value })} />
            </div>
          </div>
        )}

        {e.type === 'checklist' && <ItemsEditor items={e.items || []} onChange={(items) => set({ items })} />}
        {e.type === 'timetable' && <SlotsEditor slots={e.slots || []} onChange={(slots) => set({ slots })} />}

        <div>
          <span className={label}>Details — one point per line</span>
          <textarea
            rows={6}
            className={`${input} font-mono`}
            value={e.body || ''}
            onChange={(ev) => set({ body: ev.target.value })}
            placeholder={'Use only once a week\nUse only at night'}
          />
        </div>

        <div>
          <span className={label}>Tags (comma separated)</span>
          <input className={input} value={e.tagsText} onChange={(ev) => set({ tagsText: ev.target.value })} placeholder="night, weekly" />
        </div>

        <label className="flex items-center gap-2 text-sm text-stone-700">
          <input type="checkbox" checked={!!e.pinned} onChange={(ev) => set({ pinned: ev.target.checked })} />
          📌 Pin to top
        </label>

        <div className="flex items-center justify-between gap-2 border-t border-stone-200 pt-4">
          {!isNew ? (
            <button
              type="button"
              onClick={() => confirm(`Delete "${e.title}"? This cannot be undone.`) && onDelete(e.id)}
              className="rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
            >
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-stone-600 hover:bg-stone-100">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  )
}

function SlotsEditor({ slots, onChange }) {
  const cell = 'w-full rounded-md border border-stone-200 bg-white px-1.5 py-1 text-xs outline-none focus:border-stone-500'
  const update = (id, patch) => onChange(slots.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= slots.length) return
    const next = [...slots]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const addRow = () => {
    const last = slots[slots.length - 1]
    onChange([...slots, { id: uid(), start: last?.end || '06:00', end: '', days: {} }])
  }

  return (
    <div>
      <span className={label}>Weekly schedule — type the activity for each day (leave empty if free)</span>
      <div className="overflow-x-auto rounded-xl border border-stone-200 bg-stone-50 p-2">
        <table className="w-full min-w-[900px] border-separate border-spacing-1 text-xs">
          <thead>
            <tr className="text-stone-500">
              <th className="w-24 text-left font-medium">From</th>
              <th className="w-24 text-left font-medium">To</th>
              {DAYS.map((d) => (
                <th key={d} className="font-medium">{d}</th>
              ))}
              <th className="w-16" />
            </tr>
          </thead>
          <tbody>
            {slots.map((s, i) => (
              <tr key={s.id}>
                {s.label !== undefined ? (
                  <td colSpan={2}>
                    <input className={cell} value={s.label} placeholder="Row name" onChange={(ev) => update(s.id, { label: ev.target.value })} />
                  </td>
                ) : (
                  <>
                    <td><input type="time" className={cell} value={s.start} onChange={(ev) => update(s.id, { start: ev.target.value })} /></td>
                    <td><input type="time" className={cell} value={s.end} onChange={(ev) => update(s.id, { end: ev.target.value })} /></td>
                  </>
                )}
                {DAYS.map((d) => (
                  <td key={d}>
                    <input
                      className={cell}
                      value={s.days?.[d] || ''}
                      onChange={(ev) => update(s.id, { days: { ...s.days, [d]: ev.target.value } })}
                    />
                  </td>
                ))}
                <td className="whitespace-nowrap text-stone-400">
                  <button type="button" onClick={() => move(i, -1)} className="px-1 hover:text-stone-900" title="Move up">↑</button>
                  <button type="button" onClick={() => move(i, 1)} className="px-1 hover:text-stone-900" title="Move down">↓</button>
                  <button type="button" onClick={() => onChange(slots.filter((x) => x.id !== s.id))} className="px-1 hover:text-rose-600" title="Remove row">✕</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button type="button" onClick={addRow} className="mt-1 rounded-lg px-2 py-1 text-xs font-medium text-stone-700 hover:bg-stone-200">
          + Add time slot
        </button>
        <button type="button" onClick={() => onChange([...slots, { id: uid(), label: '', days: {} }])} className="mt-1 rounded-lg px-2 py-1 text-xs font-medium text-stone-700 hover:bg-stone-200">
          + Add row without time (like Self-care)
        </button>
      </div>
    </div>
  )
}

function ItemsEditor({ items, onChange }) {
  const [text, setText] = useState('')
  const add = () => {
    if (!text.trim()) return
    onChange([...items, { id: uid(), text: text.trim(), done: false }])
    setText('')
  }
  const move = (i, dir) => {
    const j = i + dir
    if (j < 0 || j >= items.length) return
    const next = [...items]
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  const update = (id, patch) => onChange(items.map((x) => (x.id === id ? { ...x, ...patch } : x)))

  return (
    <div>
      <span className={label}>Tasks — top = highest priority (use ↑ ↓ to reorder)</span>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={it.id} className="flex items-center gap-2">
            <input type="checkbox" checked={!!it.done} onChange={(ev) => update(it.id, { done: ev.target.checked })} className="h-5 w-5 shrink-0 accent-emerald-600" />
            <span className="w-5 shrink-0 text-right text-xs font-semibold text-rose-500">{i + 1}.</span>
            <input className={input} value={it.text} onChange={(ev) => update(it.id, { text: ev.target.value })} />
            <div className="flex shrink-0 text-stone-400">
              <button type="button" onClick={() => move(i, -1)} className="px-1.5 py-1 hover:text-stone-900" title="Higher priority">↑</button>
              <button type="button" onClick={() => move(i, 1)} className="px-1.5 py-1 hover:text-stone-900" title="Lower priority">↓</button>
              <button type="button" onClick={() => onChange(items.filter((x) => x.id !== it.id))} className="px-1.5 py-1 hover:text-rose-600" title="Remove">✕</button>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-2">
        <input
          className={input}
          value={text}
          placeholder="New task…"
          onChange={(ev) => setText(ev.target.value)}
          onKeyDown={(ev) => {
            if (ev.key === 'Enter') {
              ev.preventDefault()
              add()
            }
          }}
        />
        <button type="button" onClick={add} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
          + Add
        </button>
      </div>
    </div>
  )
}
