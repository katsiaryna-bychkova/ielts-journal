import { useState } from 'react'
import { minutesForTask, fmtDuration } from '../lib/monthStats'

export default function TaskList({
  title, tasks, doneIds, onToggle, links = {}, dateKey,
  onSaveLink, onAddCollocation, onMarkCollocationReviewed, collocations = [],
  timeLog, onSetMinutes,
}) {
  const doneMinutes = tasks
    .filter((t) => doneIds.includes(t.id))
    .reduce((s, t) => s + minutesForTask(t, timeLog, dateKey), 0)
  const totalMinutes = tasks.reduce((s, t) => s + minutesForTask(t, timeLog, dateKey), 0)

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display text-xl">{title}</h3>
        <span className="text-xs whitespace-nowrap">
          <b className="text-ink">{fmtDuration(doneMinutes)}</b>
          <span className="text-ink/40"> / {fmtDuration(totalMinutes)}</span>
        </span>
      </div>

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
                  className={`w-6 h-6 rounded-full border grid place-items-center transition shrink-0 ${
                    done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                  }`}
                >
                  {done ? '✓' : ''}
                </button>

                <span className={`flex-1 min-w-0 truncate ${done ? 'line-through text-ink/40' : ''}`}>
                  {t.title}
                </span>

                {t.defaultMinutes != null && (
                  <span className="flex items-center gap-1 shrink-0 w-[88px] justify-end">
                    <input
                      type="number"
                      min="0"
                      placeholder={String(t.defaultMinutes)}
                      value={timeLog?.[dateKey]?.[t.id] ?? ''}
                      onChange={(e) => onSetMinutes?.(t.id, e.target.value)}
                      className="w-14 px-2 py-1 rounded-full border border-black/10 text-xs tabular-nums text-right bg-white"
                      title="minutes (empty = default)"
                    />
                    <span className="text-[10px] text-ink/40">min</span>
                  </span>
                )}

                <span className="text-xs text-gold font-semibold shrink-0 w-16 text-right tabular-nums">
                  +{t.xp} XP
                </span>

                <span className="shrink-0 w-[100px] flex justify-end">
                  {t.kind === 'link' && (
                    <button className="btn-ghost text-xs" onClick={() => setOpen((v) => !v)}>
                      {link.url || link.note ? 'edit link' : 'add link'}
                    </button>
                  )}
                  {t.kind === 'collocations' && (
                    <button className="btn-ghost text-xs" onClick={onAddCollocation}>
                      + card
                    </button>
                  )}
                </span>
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
                    ? 'No cards yet. Press "+ card" in the task above.'
                    : 'Below — cards that are due for review.'}
                </div>
              )}

              {t.defaultMinutes != null && !timeLog?.[dateKey]?.[t.id] && (
                <div className="text-[10px] text-ink/30 mt-1">default: {t.defaultMinutes} min</div>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}