import {
  getDayTasksSnapshot,
  getDayEnglishTasksSnapshot,
  minutesForTask,
  fmtDuration,
} from '../lib/monthStats'
import { fmtDateKey, localDateKey } from '../lib/date'
import { getCardStatusOnDay } from '../lib/spacing'
import AutoTextarea from '../components/AutoTextarea'

function addDaysKey(dateKey, delta) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + delta)
  return localDateKey(dt)
}

export default function DayModal({ dateKey, state, setState, onClose }) {
  const doneIds = state.dayLog[dateKey]?.done ?? []
  const allTasks = getDayTasksSnapshot(dateKey, state)
  const englishIds = new Set(getDayEnglishTasksSnapshot(dateKey, state).map((t) => t.id))
  const englishClassActive = !!state.englishClass?.[dateKey]

  const cards = state.collocations ?? []

  const toggle = (task) => {
    setState((prev) => {
      const log = { ...prev.dayLog }
      const cur = new Set(log[dateKey]?.done ?? [])
      let deltaXp = 0, deltaCoins = 0
      if (cur.has(task.id)) { cur.delete(task.id); deltaXp = -task.xp; deltaCoins = -(task.coins ?? 0) }
      else { cur.add(task.id); deltaXp = task.xp; deltaCoins = task.coins ?? 0 }
      log[dateKey] = { ...(log[dateKey] ?? {}), done: [...cur] }
      return {
        ...prev,
        dayLog: log,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins),
      }
    })
  }

  const setMinutes = (task, value) => {
    const n = parseInt(value, 10)
    setState((prev) => {
      const timeLog = { ...prev.timeLog }
      const day = { ...(timeLog[dateKey] ?? {}) }
      if (Number.isNaN(n) || n < 0) delete day[task.id]
      else day[task.id] = n
      timeLog[dateKey] = day
      return { ...prev, timeLog }
    })
  }

  const setDetails = (task, value) => {
    setState((prev) => {
      const links = { ...(prev.links ?? {}) }
      const day = { ...(links[dateKey] ?? {}) }
      day[task.id] = { ...(day[task.id] ?? {}), note: value }
      links[dateKey] = day
      return { ...prev, links }
    })
  }

  const addEnglishClass = () => {
    setState((prev) => ({
      ...prev,
      englishClass: { ...(prev.englishClass ?? {}), [dateKey]: true },
    }))
  }

  const addCard = () => {
    setState((prev) => ({
      ...prev,
      collocations: [
        ...(prev.collocations ?? []),
        {
          id: crypto.randomUUID(),
          note: '',
          learnedAt: new Date(dateKey + 'T12:00:00').toISOString(),
          lastReviewedAt: null,
        },
      ],
    }))
  }

  const markCardReviewed = (id) => {
    setState((prev) => ({
      ...prev,
      collocations: (prev.collocations ?? []).map((c) =>
        c.id === id ? { ...c, lastReviewedAt: new Date(dateKey + 'T12:00:00').toISOString() } : c
      ),
    }))
  }

  const dueCards = cards.filter((c) => getCardStatusOnDay(c, dateKey) === 'due')

  // мини-календарь на 4 недели от dateKey
  const calendarDays = Array.from({ length: 28 }, (_, i) => addDaysKey(dateKey, i - 7))

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
      <div className="bg-paper rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl">{fmtDateKey(dateKey)}</h2>
          <button onClick={onClose} className="text-ink/50 hover:text-ink text-2xl leading-none">×</button>
        </div>

        {!englishClassActive && (
          <div className="mb-3">
            <button className="btn text-xs" onClick={addEnglishClass}>
              + English class
            </button>
          </div>
        )}

        <ul className="space-y-2">
          {allTasks.map((t) => {
            const done = doneIds.includes(t.id)
            const isEnglish = englishIds.has(t.id)
            const note = state.links?.[dateKey]?.[t.id]?.note ?? ''
            return (
              <li key={t.id} className="rounded-xl border border-black/5 px-3 py-2">
                <div className="flex items-center gap-2 text-sm">
                  <button
                    onClick={() => toggle(t)}
                    className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 ${
                      done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                    }`}
                  >
                    {done ? '✓' : ''}
                  </button>
                  <span className={`flex-1 ${done ? 'line-through text-ink/40' : ''}`}>{t.title}</span>
                  {isEnglish && (
                    <input
                      type="number"
                      min="0"
                      placeholder={String(t.defaultMinutes ?? '')}
                      value={state.timeLog?.[dateKey]?.[t.id] ?? ''}
                      onChange={(e) => setMinutes(t, e.target.value)}
                      className="w-16 px-2 py-1 rounded-full border border-black/10 text-xs tabular-nums text-right bg-white"
                      title="minutes"
                    />
                  )}
                  <span className="text-xs text-gold font-semibold w-14 text-right shrink-0">+{t.xp} XP</span>
                </div>

                <details className="mt-1.5">
                  <summary className="text-[11px] text-ink/50 cursor-pointer">details</summary>
                  <AutoTextarea
                    value={note}
                    onChange={(e) => setDetails(t, e.target.value)}
                    className="mt-1"
                  />
                </details>
              </li>
            )
          })}
        </ul>

        <p className="text-xs text-ink/50 mt-3">
          IELTS time for this day: {fmtDuration(
            getDayEnglishTasksSnapshot(dateKey, state).reduce(
              (s, t) => s + minutesForTask(t, state.timeLog, dateKey), 0
            )
          )}
        </p>

        <div className="mt-4 pt-4 border-t border-black/5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display text-lg">Collocations due on this day</h3>
            <button className="btn-ghost text-xs" onClick={addCard}>+ card</button>
          </div>

          {dueCards.length === 0 ? (
            <p className="text-xs text-ink/50">No cards due.</p>
          ) : (
            <ul className="space-y-1">
              {dueCards.map((c) => (
                <li key={c.id} className="flex items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-1.5">
                  <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
                  <span className="text-xs text-ink/50 w-16 shrink-0">{fmtDateKey(localDateKey(new Date(c.learnedAt)))}</span>
                  <span className="flex-1 truncate text-ink/80">{c.note || '(no note)'}</span>
                  <button className="btn-ghost text-xs" onClick={() => markCardReviewed(c.id)}>
                    reviewed ✓
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-4 pt-4 border-t border-black/5">
          <h3 className="font-display text-lg mb-2">Card review calendar</h3>
          <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((k) => {
              const [y, m, d] = k.split('-').map(Number)
              const dayDate = new Date(y, m - 1, d)
              const due = cards.filter((c) => getCardStatusOnDay(c, k) === 'due').length
              const isTarget = k === dateKey
              return (
                <div
                  key={k}
                  className={`h-10 rounded-md border text-[10px] flex flex-col items-center justify-center ${
                    isTarget ? 'border-moss border-2' : 'border-black/5'
                  }`}
                  title={`${fmtDateKey(k)} — due: ${due}`}
                >
                  <span className="text-ink/60">{dayDate.getDate()}</span>
                  {due > 0 && <span className="text-gold font-semibold">{due}</span>}
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}