import { useMemo, useState } from 'react'
import TimeField from '../components/TimeField'
import AutoTextarea from '../components/AutoTextarea'
import { fmtSmartDate } from '../lib/date'

function loadOpen(key, fallback = true) {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : v === '1'
  } catch { return fallback }
}
function saveOpen(key, val) {
  try { localStorage.setItem(key, val ? '1' : '0') } catch {}
}

const COINS_TASK = 1

export default function Tasks({ state, setState }) {
  const [title, setTitle] = useState('')
  const [timeStart, setTimeStart] = useState('')
  const [dateStart, setDateStart] = useState('')
  const [timeEnd, setTimeEnd] = useState('')
  const [dateEnd, setDateEnd] = useState('')
  const [stars, setStars] = useState(0)
  const [details, setDetails] = useState('')
  const [sortMode, setSortMode] = useState('stars')
  const [sortDir, setSortDir] = useState('desc')
  const [addOpen, setAddOpen] = useState(() => loadOpen('tasks_add_open'))
  const [editingId, setEditingId] = useState(null)

  const tasks = state.tasks ?? []
  const today = new Date()
  const todayKeyLocal = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const isTodayTask = (t) => {
    if (t.done) return false
    if (t.date === todayKeyLocal) return true
    if (!t.date && t.deadline === todayKeyLocal) return true
    if (t.date && t.deadline && todayKeyLocal >= t.date && todayKeyLocal <= t.deadline) return true
    return false
  }

  const toggleAdd = () => {
    setAddOpen((v) => { const n = !v; saveOpen('tasks_add_open', n); return n })
  }

  const resetForm = () => {
    setTitle(''); setTimeStart(''); setDateStart(''); setTimeEnd(''); setDateEnd('')
    setStars(0); setDetails(''); setEditingId(null)
  }

  const addTask = () => {
    const t = title.trim()
    if (!t) return

    const data = {
      title: t,
      time: timeStart || null,
      endTime: timeEnd || null,
      date: dateStart || null,
      deadline: dateEnd || null,
      stars,
      details,
    }

    if (editingId) {
      setState((prev) => ({
        ...prev,
        tasks: (prev.tasks ?? []).map((x) =>
          x.id === editingId ? { ...x, ...data } : x
        ),
      }))
      resetForm()
      return
    }

    setState((prev) => ({
      ...prev,
      tasks: [
        ...(prev.tasks ?? []),
        {
          id: crypto.randomUUID(),
          ...data,
          done: false,
          createdAt: new Date().toISOString(),
        },
      ],
    }))
    resetForm()
  }

  const startEdit = (t) => {
    setEditingId(t.id)
    setTitle(t.title || '')
    setTimeStart(t.time || '')
    setDateStart(t.date || '')
    setTimeEnd(t.endTime || '')
    setDateEnd(t.deadline || '')
    setStars(t.stars || 0)
    setDetails(t.details || '')
    setAddOpen(true)
    saveOpen('tasks_add_open', true)
  }

  const toggleDone = (id) => {
    setState((prev) => {
      const tasks = (prev.tasks ?? []).map((t) => (t.id === id ? { ...t, done: !t.done } : t))
      const target = tasks.find((t) => t.id === id)

      const today = new Date()
      const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

      const rewarded = { ...(prev.taskDoneReward ?? {}) }
      const todayRewarded = new Set(rewarded[key] ?? [])

      let delta = 0
      if (target?.done && !todayRewarded.has(id)) {
        delta += COINS_TASK
        todayRewarded.add(id)
      }
      rewarded[key] = [...todayRewarded]

      return {
        ...prev,
        tasks,
        coins: Math.max(0, prev.coins + delta),
        taskDoneReward: rewarded,
      }
    })
  }

  const remove = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: (prev.tasks ?? []).filter((t) => t.id !== id),
    }))
  }

  const sorted = useMemo(() => {
    const arr = [...tasks]
    arr.sort((a, b) => {
      const aToday = isTodayTask(a) ? 0 : 1
      const bToday = isTodayTask(b) ? 0 : 1
      if (aToday !== bToday) return aToday - bToday

      if (!!a.done !== !!b.done) return a.done ? 1 : -1

      if (sortMode === 'stars') {
        const d = (b.stars ?? 0) - (a.stars ?? 0)
        if (d !== 0) return sortDir === 'desc' ? d : -d
        return a.createdAt < b.createdAt ? 1 : -1
      }
      const d = a.createdAt < b.createdAt ? 1 : -1
      return sortDir === 'desc' ? d : -d
    })
    return arr
  }, [tasks, sortMode, sortDir])

  const toggleDir = () => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Tasks</h1>

      <div className="card">
        <button onClick={toggleAdd} className="w-full flex items-center justify-between">
          <h3 className="font-display text-xl">
            {editingId ? 'Edit task' : 'Add important task'}
          </h3>
          <span className="text-ink/50 text-lg">{addOpen ? '−' : '+'}</span>
        </button>

        {addOpen && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap md:flex-nowrap items-center gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="task title"
                className="flex-1 min-w-[160px] px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
              />
              <TimeField value={timeStart} onChange={setTimeStart} />
              <input
                type="date"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
                onKeyDown={(e) => e.preventDefault()}
                className="w-[128px] px-2 py-2 rounded-full border border-black/10 bg-white text-xs"
                title="start date"
              />
              <TimeField value={timeEnd} onChange={setTimeEnd} />
              <input
                type="date"
                value={dateEnd}
                onChange={(e) => setDateEnd(e.target.value)}
                onKeyDown={(e) => e.preventDefault()}
                className="w-[128px] px-2 py-2 rounded-full border border-black/10 bg-white text-xs"
                title="end date / deadline"
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-ink/50">Priority:</span>
              {[1, 2, 3].map((n) => (
                <button
                  key={n}
                  onClick={() => setStars(stars === n ? 0 : n)}
                  className={`text-lg ${stars >= n ? 'text-gold' : 'text-ink/20'}`}
                >
                  ★
                </button>
              ))}

              {editingId && (
                <button className="btn-ghost text-xs ml-auto" onClick={resetForm}>Cancel</button>
              )}
              <button
                className={`btn text-xs ${editingId ? '' : 'ml-auto'}`}
                onClick={addTask}
              >
                {editingId ? 'Save' : 'Add'}
              </button>
            </div>

            <details>
              <summary className="text-xs text-ink/50 cursor-pointer">details</summary>
              <AutoTextarea
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="mt-1"
              />
            </details>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs text-ink/50">Sort by:</span>
        <button
          className={`btn-ghost text-xs ${sortMode === 'stars' ? 'bg-sage/40' : ''}`}
          onClick={() => setSortMode('stars')}
        >
          ★ priority
        </button>
        <button
          className={`btn-ghost text-xs ${sortMode === 'date' ? 'bg-sage/40' : ''}`}
          onClick={() => setSortMode('date')}
        >
          date
        </button>
        <button className="btn-ghost text-xs" onClick={toggleDir} title="direction">
          {sortDir === 'desc' ? '↓' : '↑'}
        </button>
      </div>

      <div className="card">
        <h3 className="font-display text-xl mb-2">All tasks</h3>
        {sorted.length === 0 ? (
          <p className="text-sm text-ink/50">No tasks yet.</p>
        ) : (
          <ul className="space-y-2">
            {sorted.map((t) => {
              const isToday = isTodayTask(t)
              return (
                <li
                  key={t.id}
                  className={`flex items-start gap-3 text-sm border rounded-xl px-3 py-2 ${
                    isToday ? 'border-red-400' : 'border-black/5'
                  }`}
                >
                  <button
                    onClick={() => toggleDone(t.id)}
                    className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 mt-0.5 ${
                      t.done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                    }`}
                  >
                    {t.done ? '✓' : ''}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className={`truncate ${t.done ? 'line-through text-ink/40' : 'font-medium'}`}>
                      {t.title}
                    </div>

                    {(t.date || t.time || t.deadline || t.endTime) && (
                      <div className="text-xs text-ink/80 mt-0.5">
                        {t.date && <span>{fmtSmartDate(t.date)}</span>}
                        {t.date && t.time && ' · '}
                        {t.time && <span>{t.time}</span>}
                        {t.endTime && <span>–{t.endTime}</span>}
                        {t.deadline && (
                          <span className="ml-2">
                            deadline {fmtSmartDate(t.deadline)}
                            {t.deadlineTime && ` ${t.deadlineTime}`}
                          </span>
                        )}
                      </div>
                    )}

                    {t.details && (
                      <details className="mt-1">
                        <summary className="text-[11px] text-ink/50 cursor-pointer">details</summary>
                        <p className="text-xs text-ink/70 mt-1 whitespace-pre-wrap">{t.details}</p>
                      </details>
                    )}
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-gold text-xs">{'★'.repeat(t.stars ?? 0)}</div>
                    <div className="text-[10px] text-ink/40 mt-1">
                      added {new Date(t.createdAt).toLocaleDateString('en-US')}
                    </div>
                  </div>

                  <button
                    onClick={() => startEdit(t)}
                    className="text-ink/40 hover:text-ink text-sm shrink-0"
                    title="edit"
                  >
                    ✎
                  </button>
                  <button onClick={() => remove(t.id)} className="text-ink/40 hover:text-red-500 text-lg leading-none">×</button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}