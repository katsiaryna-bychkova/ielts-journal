import { useState } from 'react'

export default function TaskList({
  title, tasks, doneIds, onToggle, links = {}, dateKey,
  onSaveLink, onAddCollocation, onMarkCollocationReviewed, collocations = []
}) {
  return (
    <div className="card">
      <h3 className="font-display text-xl mb-3">{title}</h3>
      <ul className="space-y-3">
        {tasks.map((t) => {
          const done = doneIds.includes(t.id)
          const link = links[dateKey]?.[t.id] ?? {}
          const [open, setOpen] = useState(false)
          return (
            <li key={t.id} className="rounded-2xl border border-black/5 p-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => onToggle(t)}
                  className={`w-6 h-6 rounded-full border grid place-items-center transition ${
                    done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                  }`}
                >
                  {done ? '✓' : ''}
                </button>
                <span className={done ? 'line-through text-ink/40' : ''}>{t.title}</span>
                <span className="ml-auto text-xs text-gold font-semibold">+{t.xp} XP</span>

                {t.kind === 'link' && (
                  <button className="btn-ghost text-xs" onClick={() => setOpen((v) => !v)}>
                    {link.url || link.note ? 'edit link' : 'add link'}
                  </button>
                )}

                {t.kind === 'collocations' && (
                  <button className="btn-ghost text-xs" onClick={onAddCollocation}>
                    + card learned
                  </button>
                )}
              </div>

              {t.kind === 'link' && open && (
                <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    defaultValue={link.url ?? ''}
                    placeholder="video/article link"
                    className="px-3 py-2 rounded-full border border-black/10 text-sm"
                    onBlur={(e) => onSaveLink?.(dateKey, t.id, { url: e.target.value })}
                  />
                  <input
                    defaultValue={link.note ?? ''}
                    placeholder="short note / topic"
                    className="px-3 py-2 rounded-full border border-black/10 text-sm"
                    onBlur={(e) => onSaveLink?.(dateKey, t.id, { note: e.target.value })}
                  />
                </div>
              )}

              {t.kind === 'collocations-review' && (
                <div className="mt-2 text-xs text-ink/50">
                  {collocations.length === 0
                    ? 'No cards yet. Press "+ card learned" in the task above.'
                    : 'Below — cards that are due for review.'}
                </div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}