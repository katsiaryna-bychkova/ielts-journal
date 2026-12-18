import { useState } from 'react'
import { todayKey } from '../lib/storage'
import { fmtDayMonth } from '../lib/date'
import { GoalSlider } from './GoalCharacter'
import { ADMISSION_PRESETS } from '../data/admissionGoals'

function clampPct(n) {
  return Math.max(0, Math.min(100, Math.round(n)))
}

function InlineEdit({ value, onSave, onCancel }) {
  const [draft, setDraft] = useState(value)

  const save = () => {
    const t = draft.trim()
    if (t) onSave(t)
    else onCancel()
  }

  return (
    <div className="flex items-center gap-1 flex-1 min-w-0">
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save()
          if (e.key === 'Escape') onCancel()
        }}
        autoFocus
        className="flex-1 min-w-0 px-3 py-1 rounded-full border border-black/10 bg-white text-sm"
      />
      <button
        onClick={save}
        className="text-moss hover:text-ink text-xs shrink-0"
        title="save"
      >
        ✓
      </button>
      <button
        onClick={onCancel}
        className="text-ink/40 hover:text-red-500 text-xs shrink-0"
        title="cancel"
      >
        ×
      </button>
    </div>
  )
}

export default function LogPage({ title, logKey, state, setState }) {
  const isCareer = logKey === 'careerLog'
  const goalsKey = isCareer ? 'careerGoals' : 'admissionGoals'
  const overallKey = isCareer ? 'careerOverallPct' : 'admissionOverallPct'
  const goalsInitializedKey = isCareer ? 'careerGoalsInitialized' : 'admissionGoalsInitialized'

  const [newGoalTitle, setNewGoalTitle] = useState('')
  const [expandedGoalId, setExpandedGoalId] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [newSubtaskByGoal, setNewSubtaskByGoal] = useState({})
  const [newEntryByGoal, setNewEntryByGoal] = useState({})
  const [newEntryMinByGoal, setNewEntryMinByGoal] = useState({})

  const goals = state[goalsKey] ?? []
  const overallPct = state[overallKey] ?? 0

  const needInitGoals = !isCareer && goals.length === 0

  const initAdmissionGoals = () => {
    setState((prev) => {
      const created = ADMISSION_PRESETS.map((g) => ({
        id: crypto.randomUUID(),
        title: g.title,
        subtasks: g.items.map((t) => ({
          id: crypto.randomUUID(),
          title: t,
          done: false,
        })),
        entries: [],
      }))
      return {
        ...prev,
        [goalsKey]: created,
        [goalsInitializedKey]: true,
        [overallKey]: 0,
      }
    })
  }

  const goalPct = (g) => {
    const total = g.subtasks?.length ?? 0
    const done = g.subtasks?.filter((s) => s.done).length ?? 0
    if (total === 0) return 0
    return clampPct((done / total) * 100)
  }

  const recalcOverall = (prev) => {
    const list = prev[goalsKey] ?? []
    if (list.length === 0) return 0
    const sum = list.reduce((s, g) => s + goalPct(g), 0)
    return clampPct(sum / list.length)
  }

  const updateGoals = (updater) => {
    setState((prev) => {
      const nextGoals = updater(prev[goalsKey] ?? [])
      const next = { ...prev, [goalsKey]: nextGoals }
      next[overallKey] = recalcOverall(next)
      return next
    })
  }

  const addGoal = () => {
    const t = newGoalTitle.trim()
    if (!t) return
    updateGoals((list) => [
      ...list,
      { id: crypto.randomUUID(), title: t, subtasks: [], entries: [] },
    ])
    setNewGoalTitle('')
  }

  const removeGoal = (id) => updateGoals((list) => list.filter((g) => g.id !== id))

  const renameGoal = (id, newTitle) => {
    const t = newTitle.trim()
    if (!t) return
    updateGoals((list) =>
      list.map((g) => (g.id === id ? { ...g, title: t } : g))
    )
  }

  const addSubtask = (goalId) => {
    const title = (newSubtaskByGoal[goalId] ?? '').trim()
    if (!title) return
    updateGoals((list) =>
      list.map((g) =>
        g.id === goalId
          ? {
              ...g,
              subtasks: [
                ...(g.subtasks ?? []),
                { id: crypto.randomUUID(), title, done: false },
              ],
            }
          : g
      )
    )
    setNewSubtaskByGoal((p) => ({ ...p, [goalId]: '' }))
  }

  const toggleSubtask = (goalId, subId) => {
    updateGoals((list) =>
      list.map((g) =>
        g.id === goalId
          ? {
              ...g,
              subtasks: (g.subtasks ?? []).map((s) =>
                s.id === subId ? { ...s, done: !s.done } : s
              ),
            }
          : g
      )
    )
  }

  const removeSubtask = (goalId, subId) => {
    updateGoals((list) =>
      list.map((g) =>
        g.id === goalId
          ? { ...g, subtasks: (g.subtasks ?? []).filter((s) => s.id !== subId) }
          : g
      )
    )
  }

  const addGoalEntry = (goalId) => {
    const title = (newEntryByGoal[goalId] ?? '').trim()
    const minutes = parseInt(newEntryMinByGoal[goalId] ?? '0', 10) || 0
    if (!title && !minutes) return
    updateGoals((list) =>
      list.map((g) =>
        g.id === goalId
          ? {
              ...g,
              entries: [
                ...(g.entries ?? []),
                {
                  id: crypto.randomUUID(),
                  title,
                  minutes,
                  date: todayKey(),
                },
              ],
            }
          : g
      )
    )
    setNewEntryByGoal((p) => ({ ...p, [goalId]: '' }))
    setNewEntryMinByGoal((p) => ({ ...p, [goalId]: '' }))
  }

  const removeGoalEntry = (goalId, entryId) => {
    updateGoals((list) =>
      list.map((g) =>
        g.id === goalId
          ? { ...g, entries: (g.entries ?? []).filter((e) => e.id !== entryId) }
          : g
      )
    )
  }

  // ---------- CAREER VIEW ----------
  if (isCareer) {
    const careerTasks = state.careerTasks ?? []
    const careerNotes = state.careerNotes ?? []

    const recalcCareerPct = (nextTasks) => {
      const all = nextTasks.length
      const done = nextTasks.filter((t) => t.done).length
      return all === 0 ? 0 : clampPct((done / all) * 100)
    }

    const toggleCareerTask = (id) => {
      setState((prev) => {
        const nextTasks = (prev.careerTasks ?? []).map((t) =>
          t.id === id ? { ...t, done: !t.done } : t
        )
        return {
          ...prev,
          careerTasks: nextTasks,
          careerOverallPct: recalcCareerPct(nextTasks),
        }
      })
    }

    const addCareerTask = () => {
      const t = newGoalTitle.trim()
      if (!t) return
      setState((prev) => {
        const nextTasks = [
          ...(prev.careerTasks ?? []),
          { id: crypto.randomUUID(), title: t, done: false, createdAt: new Date().toISOString() },
        ]
        return {
          ...prev,
          careerTasks: nextTasks,
          careerOverallPct: recalcCareerPct(nextTasks),
        }
      })
      setNewGoalTitle('')
    }

    const saveCareerTaskTitle = (id, nextTitle) => {
      setState((prev) => ({
        ...prev,
        careerTasks: (prev.careerTasks ?? []).map((t) =>
          t.id === id ? { ...t, title: nextTitle } : t
        ),
      }))
      setEditingId(null)
    }

    const removeCareerTask = (id) => {
      setState((prev) => {
        const nextTasks = (prev.careerTasks ?? []).filter((t) => t.id !== id)
        return {
          ...prev,
          careerTasks: nextTasks,
          careerOverallPct: recalcCareerPct(nextTasks),
        }
      })
      if (editingId === id) setEditingId(null)
    }

    const addCareerNote = () => {
      const title = (newEntryByGoal.career ?? '').trim()
      if (!title) return
      setState((prev) => ({
        ...prev,
        careerNotes: [
          ...(prev.careerNotes ?? []),
          { id: crypto.randomUUID(), title, date: todayKey() },
        ],
      }))
      setNewEntryByGoal((p) => ({ ...p, career: '' }))
    }

    const saveCareerNoteTitle = (id, nextTitle) => {
      setState((prev) => ({
        ...prev,
        careerNotes: (prev.careerNotes ?? []).map((n) =>
          n.id === id ? { ...n, title: nextTitle } : n
        ),
      }))
      setEditingId(null)
    }

    const removeCareerNote = (id) => {
      setState((prev) => ({
        ...prev,
        careerNotes: (prev.careerNotes ?? []).filter((n) => n.id !== id),
      }))
      if (editingId === id) setEditingId(null)
    }

    return (
      <div className="p-4 md:p-8 space-y-3 md:space-y-4">
        <h1 className="font-display text-3xl md:text-4xl">{title}</h1>

        <GoalSlider pct={overallPct} variant="career" />

        <div className="card">
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="font-display text-lg">Job steps</h3>
            <span className="text-xs text-ink/50">{careerTasks.length} tasks</span>
          </div>

          <div className="flex flex-col md:flex-row gap-2 mb-3">
            <input
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCareerTask()}
              placeholder="what do I need to do for work…"
              className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
            />
            <button className="btn text-xs" onClick={addCareerTask}>Add task</button>
          </div>

          <ul className="space-y-1">
            {careerTasks.map((t) => (
              <li key={t.id} className="flex items-center gap-2 text-sm">
                <button
                  onClick={() => toggleCareerTask(t.id)}
                  className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 ${
                    t.done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                  }`}
                >
                  {t.done ? '✓' : ''}
                </button>
                {editingId === t.id ? (
                  <InlineEdit
                    value={t.title}
                    onSave={(val) => saveCareerTaskTitle(t.id, val)}
                    onCancel={() => setEditingId(null)}
                  />
                ) : (
                  <span className={`flex-1 min-w-0 truncate ${t.done ? 'line-through text-ink/40' : ''}`}>
                    {t.title}
                  </span>
                )}
                <button
                  onClick={() => setEditingId(t.id)}
                  className="ml-auto text-ink/40 hover:text-ink text-xs shrink-0"
                  title="edit task"
                >
                  ✎
                </button>
                <button
                  onClick={() => removeCareerTask(t.id)}
                  className="text-ink/40 hover:text-red-500 leading-none shrink-0"
                  title="delete task"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>

          {careerTasks.length === 0 && (
            <p className="text-sm text-ink/50">No steps yet. Add the first one above.</p>
          )}
        </div>

        <div className="card">
          <div className="flex items-baseline justify-between mb-2">
            <h3 className="font-display text-lg">Done & notes</h3>
          </div>

          <div className="flex flex-col md:flex-row gap-2 mb-3">
            <input
              value={newEntryByGoal.career ?? ''}
              onChange={(e) =>
                setNewEntryByGoal((p) => ({ ...p, career: e.target.value }))
              }
              onKeyDown={(e) => e.key === 'Enter' && addCareerNote()}
              placeholder="what did I already do…"
              className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
            />
            <button className="btn text-xs" onClick={addCareerNote}>
              + add note
            </button>
          </div>

          {careerNotes.length === 0 ? (
            <p className="text-sm text-ink/50">Nothing logged yet.</p>
          ) : (
            <ul className="space-y-1">
              {careerNotes.map((e) => (
                <li key={e.id} className="flex items-center gap-2 text-xs text-ink/60">
                  <span className="w-14 shrink-0">{fmtDayMonth(e.date)}</span>
                  {editingId === e.id ? (
                    <InlineEdit
                      value={e.title}
                      onSave={(val) => saveCareerNoteTitle(e.id, val)}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <span className="flex-1 truncate">{e.title}</span>
                  )}
                  <button
                    onClick={() => setEditingId(e.id)}
                    className="text-ink/40 hover:text-ink text-xs shrink-0"
                    title="edit note"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => removeCareerNote(e.id)}
                    className="text-ink/40 hover:text-red-500 shrink-0"
                    title="delete note"
                  >
                    ×
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    )
  }

  // ---------- ADMISSION VIEW ----------
  return (
    <div className="p-4 md:p-8 space-y-3 md:space-y-4">
      <h1 className="font-display text-3xl md:text-4xl">{title}</h1>

      <GoalSlider pct={overallPct} variant="admission" />

      <div className="card">
        <div className="flex items-baseline justify-between mb-2">
          <h3 className="font-display text-lg">Goals & milestones</h3>
          <span className="text-xs text-ink/50">{goals.length} goals</span>
        </div>

        {needInitGoals && (
          <div className="mb-3">
            <p className="text-xs text-ink/60 mb-2">
              Add ready-made goals for admission (6 groups with subtasks)?
            </p>
            <button className="btn text-xs" onClick={initAdmissionGoals}>
              Add preset goals
            </button>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-2 mb-3">
          <input
            value={newGoalTitle}
            onChange={(e) => setNewGoalTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addGoal()}
            placeholder="new goal title…"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <button className="btn text-xs" onClick={addGoal}>Add goal</button>
        </div>

        <ul className="space-y-2">
          {goals.map((g) => {
            const pct = goalPct(g)
            const open = expandedGoalId === g.id
            const doneCount = (g.subtasks ?? []).filter((s) => s.done).length
            const totalCount = (g.subtasks ?? []).length
            return (
              <li key={g.id} className="border border-black/5 rounded-2xl p-2.5">
                <div className="flex items-center gap-2">
                  {editingId === g.id ? (
                    <InlineEdit
                      value={g.title}
                      onSave={(val) => {
                        renameGoal(g.id, val)
                        setEditingId(null)
                      }}
                      onCancel={() => setEditingId(null)}
                    />
                  ) : (
                    <button
                      onClick={() => setExpandedGoalId(open ? null : g.id)}
                      className="flex-1 text-left flex items-center gap-2 min-w-0"
                    >
                      <span className="text-sm font-medium truncate">{g.title}</span>
                      <span className="text-xs text-ink/40 shrink-0">
                        {doneCount}/{totalCount}
                      </span>
                      <span className="text-lg text-ink/40 shrink-0">{open ? '−' : '+'}</span>
                    </button>
                  )}
                  <button
                    onClick={() => setEditingId(g.id)}
                    className="text-ink/40 hover:text-ink text-xs shrink-0"
                    title="rename goal"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => removeGoal(g.id)}
                    className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                    title="delete goal"
                  >
                    ×
                  </button>
                </div>

                <div className="mt-2 relative h-2.5 bg-sage/40 rounded-full overflow-hidden">
                  <div
                    className="absolute inset-y-0 left-0 rounded-full transition-all"
                    style={{
                      width: `${pct}%`,
                      background:
                        pct < 35 ? '#9bbf95' :
                        pct < 60 ? '#6fa16a' :
                        pct < 85 ? '#4f8a4a' : '#2f6b35',
                    }}
                  />
                </div>
                <div className="text-[10px] text-ink/45 mt-1">{pct}%</div>

                {open && (
                  <div className="mt-2 space-y-2">
                    <ul className="space-y-1">
                      {(g.subtasks ?? []).map((s) => (
                        <li key={s.id} className="flex items-center gap-2 text-sm">
                          <button
                            onClick={() => toggleSubtask(g.id, s.id)}
                            className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 ${
                              s.done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                            }`}
                          >
                            {s.done ? '✓' : ''}
                          </button>
                          <span className={s.done ? 'line-through text-ink/40' : ''}>
                            {s.title}
                          </span>
                          <button
                            onClick={() => removeSubtask(g.id, s.id)}
                            className="ml-auto text-ink/40 hover:text-red-500 leading-none"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex gap-2">
                      <input
                        value={newSubtaskByGoal[g.id] ?? ''}
                        onChange={(e) =>
                          setNewSubtaskByGoal((p) => ({ ...p, [g.id]: e.target.value }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && addSubtask(g.id)}
                        placeholder="new subtask…"
                        className="flex-1 px-3 py-1.5 rounded-full border border-black/10 bg-white text-xs"
                      />
                      <button className="btn-ghost text-xs" onClick={() => addSubtask(g.id)}>
                        + subtask
                      </button>
                    </div>

                    {(g.entries ?? []).length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {(g.entries ?? []).map((e) => (
                          <li key={e.id} className="flex items-center gap-2 text-xs text-ink/60">
                            <span className="w-14 shrink-0">{fmtDayMonth(e.date)}</span>
                            <span className="flex-1 truncate">{e.title}</span>
                            {e.minutes ? <span className="shrink-0">{e.minutes}m</span> : null}
                            <button
                              onClick={() => removeGoalEntry(g.id, e.id)}
                              className="text-ink/40 hover:text-red-500"
                            >
                              ×
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="flex gap-2">
                      <input
                        value={newEntryByGoal[g.id] ?? ''}
                        onChange={(e) =>
                          setNewEntryByGoal((p) => ({ ...p, [g.id]: e.target.value }))
                        }
                        onKeyDown={(e) => e.key === 'Enter' && addGoalEntry(g.id)}
                        placeholder="entry: something done, but not in tasks…"
                        className="flex-1 px-3 py-1.5 rounded-full border border-black/10 bg-white text-xs"
                      />
                      <input
                        type="number"
                        min="0"
                        value={newEntryMinByGoal[g.id] ?? ''}
                        onChange={(e) =>
                          setNewEntryMinByGoal((p) => ({ ...p, [g.id]: e.target.value }))
                        }
                        placeholder="min"
                        className="w-20 px-2 py-1.5 rounded-full border border-black/10 bg-white text-xs text-right tabular-nums"
                      />
                      <button className="btn-ghost text-xs" onClick={() => addGoalEntry(g.id)}>
                        + entry
                      </button>
                    </div>
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}