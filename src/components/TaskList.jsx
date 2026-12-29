import { useState } from 'react'
import { minutesForTask, fmtDuration } from '../lib/monthStats'
import AutoTextarea from './AutoTextarea'

function TaskRow({
  t, done, link, dateKey, timeLog, mockScores,
  onToggle, onSaveLink, onAddCollocation, onSetMinutes, setMockScore,
  collocations,
}) {
  const [open, setOpen] = useState(false)
  const [bandOpen, setBandOpen] = useState(false)

  const isMock = t.id?.startsWith('mock-')
  const section = t.id?.startsWith('mock-')
    ? t.id.replace('mock-', '').split('-')[0]
    : null
  const isWriting = section === 'writing'
  const score = section ? mockScores?.[dateKey]?.[section] : null

  // Локальные поля Task 1 / Task 2 для Writing (не хранятся отдельно)
  const [writingT1, setWritingT1] = useState('')
  const [writingT2, setWritingT2] = useState('')

  const applyWriting = (t1Raw, t2Raw) => {
    const t1 = parseFloat(t1Raw)
    const t2 = parseFloat(t2Raw)
    const v1 = Number.isNaN(t1) ? 5.0 : t1
    const v2 = Number.isNaN(t2) ? 5.0 : t2
    const weighted = v1 * 0.33 + v2 * 0.67
    setMockScore?.('writing', weighted.toFixed(2))
  }

  return (
    <li className="rounded-2xl border border-black/5 p-3">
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

        <span className="shrink-0 w-[110px] flex justify-end gap-1">
          {t.kind === 'link' && (
            <button className="btn-ghost text-xs" onClick={() => setOpen((v) => !v)}>
              {link.url || link.note ? 'edit link' : '+ link'}
            </button>
          )}
          {t.kind === 'collocations' && (
            <button className="btn-ghost text-xs" onClick={onAddCollocation}>
              + card
            </button>
          )}
          {isMock && section && !isWriting && (
            <button className="btn-ghost text-xs" onClick={() => setBandOpen((v) => !v)}>
              {score != null ? `band ${score}` : '+ band'}
            </button>
          )}
          {isWriting && (
            <button className="btn-ghost text-xs" onClick={() => setBandOpen((v) => !v)}>
              {score != null ? `band ${Number(score).toFixed(1)}` : '+ bands'}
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

      {isMock && section && !isWriting && bandOpen && (
        <div className="mt-2 flex items-center gap-2">
          <span className="text-xs text-ink/50">Mock band:</span>
          <input
            type="number"
            step="0.5"
            min="0"
            max="9"
            defaultValue={score ?? ''}
            onChange={(e) => setMockScore?.(section, e.target.value)}
            className="w-20 px-3 py-1.5 rounded-full border border-black/10 text-sm tabular-nums text-right bg-white"
            placeholder="0–9"
          />
        </div>
      )}

      {isWriting && bandOpen && (
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink/50">Task 1 (33%):</span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={writingT1}
              onChange={(e) => {
                setWritingT1(e.target.value)
                applyWriting(e.target.value, writingT2)
              }}
              className="w-20 px-3 py-1.5 rounded-full border border-black/10 text-sm tabular-nums text-right bg-white"
              placeholder="5.0"
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink/50">Task 2 (67%):</span>
            <input
              type="number"
              step="0.5"
              min="0"
              max="9"
              value={writingT2}
              onChange={(e) => {
                setWritingT2(e.target.value)
                applyWriting(writingT1, e.target.value)
              }}
              className="w-20 px-3 py-1.5 rounded-full border border-black/10 text-sm tabular-nums text-right bg-white"
              placeholder="5.0"
            />
          </div>
        </div>
      )}

      {t.kind === 'collocations-review' && (
        <div className="mt-2 text-xs text-ink/50">
          {collocations.length === 0
            ? 'No cards yet. Press "+ card" in the task above.'
            : 'Below — cards that are due for review.'}
        </div>
      )}

      {t.kind !== 'link' && (
        <details className="mt-2">
          <summary className="text-xs text-ink/50 cursor-pointer">details</summary>
          <AutoTextarea
            defaultValue={link.note ?? ''}
            onBlur={(e) => onSaveLink?.(dateKey, t.id, { note: e.target.value })}
            className="mt-1"
          />
        </details>
      )}

      {t.defaultMinutes != null && !timeLog?.[dateKey]?.[t.id] && (
        <div className="text-[10px] text-ink/30 mt-1">default: {t.defaultMinutes} min</div>
      )}
    </li>
  )
}

export default function TaskList({
  title, tasks, doneIds, onToggle, links = {}, dateKey,
  onSaveLink, onAddCollocation, onMarkCollocationReviewed, collocations = [],
  timeLog, onSetMinutes, mockScores = {}, setMockScore,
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
          return (
            <TaskRow
              key={t.id}
              t={t}
              done={done}
              link={link}
              dateKey={dateKey}
              timeLog={timeLog}
              mockScores={mockScores}
              onToggle={onToggle}
              onSaveLink={onSaveLink}
              onAddCollocation={onAddCollocation}
              onSetMinutes={onSetMinutes}
              setMockScore={setMockScore}
              collocations={collocations}
            />
          )
        })}
      </ul>
    </div>
  )
}