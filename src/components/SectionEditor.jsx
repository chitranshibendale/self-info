import { useState } from 'react'
import Modal from './Modal'
import { COLORS } from '../storage'

const EMOJIS = ['🗓️', '⏰', '💄', '💰', '🏠', '🩺', '🍳', '✈️', '📚', '💼', '🚗', '🎁', '🧘', '📱', '👗', '🔑', '⭐', '📝']

export default function SectionEditor({ section, entryCount, onSave, onDelete, onClose }) {
  const isNew = !section.id
  const [s, setS] = useState(section)

  return (
    <Modal title={isNew ? 'New section' : 'Edit section'} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (s.name.trim()) onSave({ ...s, name: s.name.trim() })
        }}
        className="space-y-4"
      >
        <input
          autoFocus
          className="w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-stone-500 focus:ring-2 focus:ring-stone-200"
          placeholder="Section name, e.g. Health"
          value={s.name}
          onChange={(e) => setS({ ...s, name: e.target.value })}
        />
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500">Icon</div>
          <div className="flex flex-wrap gap-1">
            {EMOJIS.map((em) => (
              <button
                type="button"
                key={em}
                onClick={() => setS({ ...s, emoji: em })}
                className={`h-10 w-10 rounded-lg text-xl ${s.emoji === em ? 'bg-stone-900' : 'hover:bg-stone-100'}`}
              >
                {em}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-xs font-medium uppercase tracking-wide text-stone-500">Colour</div>
          <div className="flex flex-wrap gap-2">
            {Object.keys(COLORS).map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setS({ ...s, color: c })}
                className={`rounded-full border px-3 py-1 text-sm capitalize ${COLORS[c]} ${s.color === c ? 'ring-2 ring-stone-900 ring-offset-1' : ''}`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 pt-4">
          {!isNew ? (
            <button
              type="button"
              onClick={() =>
                confirm(`Delete section "${s.name}" and its ${entryCount} entr${entryCount === 1 ? 'y' : 'ies'}? This cannot be undone.`) &&
                onDelete(s.id)
              }
              className="rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
            >
              Delete section
            </button>
          ) : (
            <span />
          )}
          <button type="submit" className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700">
            Save
          </button>
        </div>
      </form>
    </Modal>
  )
}
