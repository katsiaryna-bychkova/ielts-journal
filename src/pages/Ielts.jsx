import { useMemo, useState } from 'react'
import TaskList from '../components/TaskList'
import ScheduleModal from '../components/ScheduleModal'
import AutoTextarea from '../components/AutoTextarea'
import { IELTS_DAILY_TASKS, DAILY_SCHOOL } from '../data/tasks'
import { getTodayScheduleTasks, EXTRA_ENGLISH_TASKS, getTodayExtraEnglishTasks } from '../data/schedule'
import { getCurrentTheme } from '../data/themes'
import { getDueItems, INTERVALS, getCardStatusOnDay, getReviewInfo } from '../lib/spacing'
import { todayKey, addCollocation, markCollocationReviewed, setTaskLink, syncIeltsBasic } from '../lib/storage'
import { fmtDayMonth, fmtDateKey, localDateKey, daysBetween } from '../lib/date'
import {
  countFullIeltsDaysThisMonth,
  dayMinutesDone, dayMinutesPlanned,
  weekMinutesDone, monthMinutesDone, totalMinutesDone,
  fmtDuration, getEnglishClassTask, ENGLISH_CLASS_TASK_ID,
} from '../lib/monthStats'

function loadCollapsed() {
  try { return localStorage.getItem('ielts_colloc_collapsed') === '1' } catch { return false }
}
function saveCollapsed(v) {
  try { localStorage.setItem('ielts_colloc_collapsed', v ? '1' : '0') } catch {}
}

export default function Ielts({ state, setState }) {
  const key = todayKey()
  const weekday = new Date().getDay()
  const doneIds = state.dayLog[key]?.done ?? []

  const [scheduleOpen, setScheduleOpen] = useState(false)
  const [cardCalOpen, setCardCalOpen] = useState(false)
  const [cardMonthOffset, setCardMonthOffset] = useState(0)
  const [selectedCardDay, setSelectedCardDay] = useState(null)
  const [newExtraTitle, setNewExtraTitle] = useState('')
  const [newExtraMinutes, setNewExtraMinutes] = useState('30')
  const [collocCollapsed, setCollocCollapsed] = useState(loadCollapsed)

  const scheduledTasks = getTodayScheduleTasks(weekday, key, state.schedule)
  const extraEnglishToday = getTodayExtraEnglishTasks(key, state)
  const englishClassTask = useMemo(
    () => getEnglishClassTask(key, state),
    [key, state.englishClass]
  )
  const englishClassActive = !!state.englishClass?.[key]
  const englishClassDetails = state.links?.[key]?.[ENGLISH_CLASS_TASK_ID]?.note ?? ''
  const englishClassMinutes = state.timeLog?.[key]?.[ENGLISH_CLASS_TASK_ID] ?? ''
  const englishClassDone = doneIds.includes(ENGLISH_CLASS_TASK_ID)

  const { theme, isReview } = getCurrentTheme()
  const themeLabel = isReview ? 'review' : theme.title

  const fullIeltsDays = countFullIeltsDaysThisMonth(state.dayLog, new Date(), state.schedule, state)

  const allTasks = useMemo(() => [
    ...IELTS_DAILY_TASKS,
    ...scheduledTasks,
    ...DAILY_SCHOOL,
    ...extraEnglishToday,
    ...(englishClassTask ? [englishClassTask] : []),
  ], [scheduledTasks, extraEnglishToday, englishClassTask])

  const buildEnglishSnapshot = (stateObj) => {
    const ec = getEnglishClassTask(key, stateObj)
    return [
      ...IELTS_DAILY_TASKS,
      ...getTodayScheduleTasks(weekday, key, stateObj.schedule),
      ...getTodayExtraEnglishTasks(key, stateObj),
      ...(ec ? [ec] : []),
    ].map((t) => ({
      id: t.id,
      title: t.title,
      defaultMinutes: t.defaultMinutes ?? t.minutes ?? 0,
      xp: t.xp,
      coins: t.coins ?? 0,
    }))
  }

  const toggle = (task) => {
    setState((prev) => {
      const log = { ...prev.dayLog }
      const before = new Set(log[key]?.done ?? [])
      const cur = new Set(before)
      const autoMarkedBefore = prev.basicAutoMarked?.[key] ?? []

      if (cur.has(task.id)) cur.delete(task.id)
      else cur.add(task.id)

      const { autoMarked } = syncIeltsBasic(cur, task, autoMarkedBefore)

      let deltaXp = 0, deltaCoins = 0
      const seen = new Set()
      for (const t of allTasks) {
        if (seen.has(t.id)) continue
        seen.add(t.id)
        const was = before.has(t.id)
        const now = cur.has(t.id)
        if (was !== now) {
          if (now) { deltaXp += t.xp; deltaCoins += t.coins ?? 0 }
          else { deltaXp -= t.xp; deltaCoins -= t.coins ?? 0 }
        }
      }

      const englishSnapshot = buildEnglishSnapshot(prev)

      log[key] = { done: [...cur], tasks: englishSnapshot }
      return {
        ...prev,
        dayLog: log,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins),
        basicAutoMarked: { ...(prev.basicAutoMarked ?? {}), [key]: autoMarked },
      }
    })
  }

  const onAddCollocation = () => setState((prev) => addCollocation(prev))
  const onMarkCollocationReviewed = (id) => setState((prev) => markCollocationReviewed(prev, id))
  const onSaveLink = (dateKey, taskId, patch) => setState((prev) => setTaskLink(prev, dateKey, taskId, patch))

  const removeCollocation = (id) => {
    setState((prev) => ({
      ...prev,
      collocations: (prev.collocations ?? []).filter((c) => c.id !== id),
    }))
  }

  const setMinutes = (taskId, value) => {
    const n = parseInt(value, 10)
    setState((prev) => {
      const tl = { ...prev.timeLog }
      const day = { ...(tl[key] ?? {}) }
      if (Number.isNaN(n) || n < 0) delete day[taskId]
      else day[taskId] = n
      tl[key] = day
      return { ...prev, timeLog: tl }
    })
  }

  const addEnglishClass = () => {
    setState((prev) => {
      const nextState = {
        ...prev,
        englishClass: { ...(prev.englishClass ?? {}), [key]: true },
      }
      const log = { ...(prev.dayLog ?? {}) }
      log[key] = {
        ...(log[key] ?? {}),
        tasks: buildEnglishSnapshot(nextState),
      }
      return { ...nextState, dayLog: log }
    })
  }

  const removeEnglishClass = () => {
    setState((prev) => {
      const ecTaskBefore = getEnglishClassTask(key, prev)
      const nextEnglishClass = { ...(prev.englishClass ?? {}) }
      delete nextEnglishClass[key]
      const nextState = { ...prev, englishClass: nextEnglishClass }

      const log = { ...(prev.dayLog ?? {}) }
      const day = { ...(log[key] ?? {}) }
      const done = new Set(day.done ?? [])
      let deltaXp = 0, deltaCoins = 0

      if (done.has(ENGLISH_CLASS_TASK_ID)) {
        done.delete(ENGLISH_CLASS_TASK_ID)
        if (ecTaskBefore) {
          deltaXp = -(ecTaskBefore.xp ?? 0)
          deltaCoins = -(ecTaskBefore.coins ?? 0)
        }
      }

      day.done = [...done]
      day.tasks = buildEnglishSnapshot(nextState)
      log[key] = day

      const links = { ...(prev.links ?? {}) }
      if (links[key]) {
        const lday = { ...links[key] }
        delete lday[ENGLISH_CLASS_TASK_ID]
        links[key] = lday
      }

      const timeLog = { ...(prev.timeLog ?? {}) }
      if (timeLog[key]) {
        const tday = { ...timeLog[key] }
        delete tday[ENGLISH_CLASS_TASK_ID]
        timeLog[key] = tday
      }

      return {
        ...nextState,
        dayLog: log,
        links,
        timeLog,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins),
      }
    })
  }

  const dueCollocations = useMemo(() => getDueItems(state.collocations), [state.collocations])

  const usedShadowingLinks = useMemo(() => {
    const out = []
    for (const [date, tasks] of Object.entries(state.links)) {
      const l = tasks['ielts-shadowing-bbc']
      if (l?.url || l?.note) out.push({ date, ...l })
    }
    return out.sort((a, b) => (a.date < b.date ? 1 : -1))
  }, [state.links])

  const totalCards = state.collocations.length
  const now = new Date()

  const mockScores = state.mockScores ?? {}
  const sectionAvg = (section) => {
    const vals = []
    for (const day of Object.values(mockScores)) {
      if (day?.[section] != null) vals.push(day[section])
    }
    if (vals.length === 0) return null
    return vals.reduce((s, v) => s + v, 0) / vals.length
  }
  const sectionAverages = {
    listening: sectionAvg('listening'),
    reading: sectionAvg('reading'),
    writing: sectionAvg('writing'),
    speaking: sectionAvg('speaking'),
  }
  const sectionAveragesList = [sectionAverages.listening, sectionAverages.reading, sectionAverages.writing, sectionAverages.speaking].filter((v) => v != null)
  const overallAvg = sectionAveragesList.length > 0
    ? sectionAveragesList.reduce((s, v) => s + v, 0) / sectionAveragesList.length
    : null

  const customExtra = state.extraEnglishCustom ?? []
  const allExtraTemplates = [...EXTRA_ENGLISH_TASKS, ...customExtra]

  const addedExtraIds = new Set((state.extraEnglishToday?.[key] ?? []).map((t) => t.templateId))
  const availableExtra = allExtraTemplates.filter((t) => !addedExtraIds.has(t.id))

  const addExtraEnglish = (template) => {
    setState((prev) => {
      const today = prev.extraEnglishToday ?? {}
      const list = today[key] ?? []
      if (list.some((t) => t.templateId === template.id)) return prev
      const newTask = {
        id: `extra-en-${template.id}-${key}`,
        templateId: template.id,
        title: template.title,
        minutes: template.minutes,
      }
      return {
        ...prev,
        extraEnglishToday: {
          ...today,
          [key]: [...list, newTask],
        },
      }
    })
  }

  const addCustomExtra = () => {
    const title = newExtraTitle.trim()
    if (!title) return
    const minutes = parseInt(newExtraMinutes, 10) || 30
    const template = {
      id: `custom-en-${crypto.randomUUID()}`,
      title,
      minutes,
      custom: true,
    }
    setState((prev) => ({
      ...prev,
      extraEnglishCustom: [...(prev.extraEnglishCustom ?? []), template],
      extraEnglishToday: {
        ...(prev.extraEnglishToday ?? {}),
        [key]: [...((prev.extraEnglishToday?.[key]) ?? []), {
          id: `extra-en-${template.id}-${key}`,
          templateId: template.id,
          title: template.title,
          minutes: template.minutes,
        }],
      },
    }))
    setNewExtraTitle('')
    setNewExtraMinutes('30')
  }

  const removeCustomExtra = (templateId) => {
    setState((prev) => ({
      ...prev,
      extraEnglishCustom: (prev.extraEnglishCustom ?? []).filter((t) => t.id !== templateId),
      extraEnglishToday: {
        ...(prev.extraEnglishToday ?? {}),
        [key]: ((prev.extraEnglishToday?.[key]) ?? []).filter((t) => t.templateId !== templateId),
      },
    }))
  }

  const removeExtraEnglish = (id) => {
    setState((prev) => {
      const today = prev.extraEnglishToday ?? {}
      const list = today[key] ?? []
      return {
        ...prev,
        extraEnglishToday: {
          ...today,
          [key]: list.filter((t) => t.id !== id),
        },
      }
    })
  }

  const hasExtraList = (englishClassActive && englishClassTask) || extraEnglishToday.length > 0

  // --- Card calendar helpers ---
  const cardMonthCursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + cardMonthOffset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [cardMonthOffset])

  const cardMonthDays = useMemo(() => {
    const y = cardMonthCursor.getFullYear(), m = cardMonthCursor.getMonth()
    const first = new Date(y, m, 1)
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const firstWd = first.getDay() === 0 ? 6 : first.getDay() - 1
    return { y, m, daysInMonth, firstWd }
  }, [cardMonthCursor])

  const cards = state.collocations ?? []

  const addCardForDate = (dateKey) => {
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

  const markCardReviewedOnDate = (id, dateKey) => {
    setState((prev) => ({
      ...prev,
      collocations: (prev.collocations ?? []).map((c) =>
        c.id === id ? { ...c, lastReviewedAt: new Date(dateKey + 'T12:00:00').toISOString() } : c
      ),
    }))
  }

  const unmarkCardReviewed = (id) => {
    setState((prev) => ({
      ...prev,
      collocations: (prev.collocations ?? []).map((c) =>
        c.id === id ? { ...c, lastReviewedAt: null } : c
      ),
    }))
  }

  const cardsAddedOnDay = (dateKey) => cards.filter((c) => c.learnedAt && localDateKey(new Date(c.learnedAt)) === dateKey)
  const cardsReviewedOnDay = (dateKey) => cards.filter((c) => c.lastReviewedAt && localDateKey(new Date(c.lastReviewedAt)) === dateKey)
  const cardsMissedOnDay = (dateKey) => {
    const due = cards.filter((c) => getCardStatusOnDay(c, dateKey) === 'due')
    const reviewedIds = new Set(cardsReviewedOnDay(dateKey).map((c) => c.id))
    return due.filter((c) => !reviewedIds.has(c.id))
  }

  const selectedDayAdded = selectedCardDay ? cardsAddedOnDay(selectedCardDay) : []
  const selectedDayReviewed = selectedCardDay ? cardsReviewedOnDay(selectedCardDay) : []
  const selectedDayMissed = selectedCardDay ? cardsMissedOnDay(selectedCardDay) : []

  const cardLabel = (c) => {
    const learned = c.learnedAt ? fmtDayMonth(c.learnedAt) : '—'
    return c.note ? `${c.note} · learned ${learned}` : `Card learned ${learned}`
  }

  const daysSince = (c) => c.learnedAt ? daysBetween(c.learnedAt) : 0

  const toggleColloc = () => {
    setCollocCollapsed((v) => {
      const n = !v
      saveCollapsed(n)
      return n
    })
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <h1 className="font-display text-3xl md:text-4xl">IELTS</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper border border-black/5 text-sm">
            <span className="font-display text-lg text-moss">{fullIeltsDays}</span>
            <span>🔥 full IELTS days this month</span>
          </div>
          <button className="btn-ghost text-xs" onClick={() => setCardCalOpen(true)}>
            Card review calendar
          </button>
          <button className="btn-ghost text-xs" onClick={() => setScheduleOpen(true)}>
            Schedule
          </button>
        </div>
      </div>

      <div className="card py-4">
        <h3 className="font-display text-lg mb-2">Time on IELTS</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <span className="text-ink/50 text-xs block">Today</span>
            <b>{fmtDuration(dayMinutesDone(now, state.timeLog, state.dayLog, state.schedule, state))}</b>
            <span className="text-ink/40"> / {fmtDuration(dayMinutesPlanned(now, state.timeLog, state.schedule, state))}</span>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">This week</span>
            <b>{fmtDuration(weekMinutesDone(now, state.timeLog, state.dayLog, state.schedule, state))}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">This month</span>
            <b>{fmtDuration(monthMinutesDone(now, state.timeLog, state.dayLog, state.schedule, state))}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Total</span>
            <b>{fmtDuration(totalMinutesDone(state.timeLog, state.dayLog, state.schedule, state))}</b>
          </div>
        </div>
      </div>

      <TaskList
        title="Daily basic tasks"
        tasks={IELTS_DAILY_TASKS.filter((t) => !t.extra)}
        doneIds={doneIds}
        onToggle={toggle}
        links={state.links}
        dateKey={key}
        onSaveLink={onSaveLink}
        onAddCollocation={onAddCollocation}
        onMarkCollocationReviewed={onMarkCollocationReviewed}
        collocations={state.collocations}
        timeLog={state.timeLog}
        onSetMinutes={setMinutes}
        mockScores={mockScores}
        setMockScore={(section, value) => {
          setState((prev) => {
            const ms = { ...(prev.mockScores ?? {}) }
            const day = { ...(ms[key] ?? {}) }
            const n = parseFloat(value)
            if (Number.isNaN(n)) delete day[section]
            else day[section] = n
            ms[key] = day
            return { ...prev, mockScores: ms }
          })
        }}
      />

      <TaskList
        title={`Extra for topic: ${themeLabel}`}
        tasks={IELTS_DAILY_TASKS.filter((t) => t.extra)}
        doneIds={doneIds}
        onToggle={toggle}
        links={state.links}
        dateKey={key}
        onSaveLink={onSaveLink}
        timeLog={state.timeLog}
        onSetMinutes={setMinutes}
      />

      {(scheduledTasks.length > 0 || extraEnglishToday.length > 0) && (
        <TaskList
          title="Scheduled for today"
          tasks={[...scheduledTasks, ...extraEnglishToday]}
          doneIds={doneIds}
          onToggle={toggle}
          links={state.links}
          dateKey={key}
          onSaveLink={onSaveLink}
          timeLog={state.timeLog}
          onSetMinutes={setMinutes}
          mockScores={mockScores}
          setMockScore={(section, value) => {
            setState((prev) => {
              const ms = { ...(prev.mockScores ?? {}) }
              const day = { ...(ms[key] ?? {}) }
              const n = parseFloat(value)
              if (Number.isNaN(n)) delete day[section]
              else day[section] = n
              ms[key] = day
              return { ...prev, mockScores: ms }
            })
          }}
        />
      )}

      <div className="card">
        <h3 className="font-display text-xl mb-3">Mock averages</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
          <div>
            <span className="text-ink/50 text-xs block">Listening</span>
            <b>{sectionAverages.listening != null ? sectionAverages.listening.toFixed(1) : '—'}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Reading</span>
            <b>{sectionAverages.reading != null ? sectionAverages.reading.toFixed(1) : '—'}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Writing</span>
            <b>{sectionAverages.writing != null ? sectionAverages.writing.toFixed(1) : '—'}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Speaking</span>
            <b>{sectionAverages.speaking != null ? sectionAverages.speaking.toFixed(1) : '—'}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Overall</span>
            <b>{overallAvg != null ? overallAvg.toFixed(1) : '—'}</b>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-baseline justify-between">
          <button onClick={toggleColloc} className="flex items-center gap-2 text-left">
            <h3 className="font-display text-xl">Collocations: spaced repetition</h3>
            <span className="text-ink/40 text-lg leading-none">{collocCollapsed ? '+' : '−'}</span>
          </button>
          <span className="text-xs text-ink/50">total cards: {totalCards}</span>
        </div>

        {!collocCollapsed && (
          <>
            <div className="mt-2 text-[11px] text-ink/45">
              Интервалы повторения: {INTERVALS.map((d) => `${d} дн.`).join(' · ')}
            </div>

            {dueCollocations.length === 0 && <p className="text-sm text-ink/50 mt-3">No reviews today.</p>}

            <ul className="mt-3 space-y-2">
              {dueCollocations.map((c) => {
                const d = daysSince(c)
                const hit = INTERVALS.filter((x) => x <= d)
                const stage = hit.length > 0 ? hit[hit.length - 1] : null
                return (
                  <li key={c.id} className="flex items-center gap-3 text-sm border border-black/5 rounded-xl px-3 py-2">
                    <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
                    <span className="text-ink/80 w-14 shrink-0">{fmtDayMonth(c.learnedAt)}</span>
                    <span className="text-ink/50 flex-1 min-w-0 truncate">
                      {d} дн. с изучения{stage ? ` · пора на ${stage}-й день` : ''}
                    </span>
                    <button className="btn-ghost text-xs shrink-0" onClick={() => onMarkCollocationReviewed(c.id)}>
                      reviewed ✓
                    </button>
                    <button
                      onClick={() => removeCollocation(c.id)}
                      className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                      title="delete"
                    >
                      ×
                    </button>
                  </li>
                )
              })}
            </ul>

            {state.collocations.length > 0 && (
              <details className="mt-4">
                <summary className="text-xs text-ink/50 cursor-pointer">show all cards and status</summary>
                <ul className="mt-2 space-y-1">
                  {state.collocations
                    .map((c) => ({ c, info: getReviewInfo(c.learnedAt, c.lastReviewedAt) }))
                    .sort((a, b) => (a.c.learnedAt < b.c.learnedAt ? 1 : -1))
                    .map(({ c, info }) => (
                      <li key={c.id} className="text-xs flex gap-3 items-center">
                        <span className="w-14 shrink-0">{fmtDayMonth(c.learnedAt)}</span>
                        <span className={info.due ? 'text-gold font-semibold' : 'text-ink/50'}>{info.reason}</span>
                        <button
                          onClick={() => removeCollocation(c.id)}
                          className="ml-auto text-ink/40 hover:text-red-500"
                          title="delete"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                </ul>
              </details>
            )}
          </>
        )}
      </div>

      {usedShadowingLinks.length > 0 && (
        <div className="card">
          <h3 className="font-display text-xl mb-3">Shadowing: already done (no repeats)</h3>
          <ul className="space-y-2 text-sm">
            {usedShadowingLinks.map((l, i) => (
              <li key={i} className="flex gap-3 items-center">
                <span className="text-ink/50 w-14 shrink-0">{fmtDateKey(l.date)}</span>
                {l.url && (
                  <a href={l.url} target="_blank" rel="noreferrer" className="underline text-moss truncate max-w-[300px]">
                    {l.url}
                  </a>
                )}
                {l.note && <span className="text-ink/60">{l.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card">
        <div className="flex items-baseline justify-between mb-3">
          <h3 className="font-display text-xl">Extra English tasks</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink/50">+30 XP · +5 🪙 each</span>
            {!englishClassActive && (
              <button className="btn-ghost text-xs" onClick={addEnglishClass}>
                + English class
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-2 mb-3">
          <input
            value={newExtraTitle}
            onChange={(e) => setNewExtraTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomExtra()}
            placeholder="new extra task…"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <input
            type="number"
            min="0"
            value={newExtraMinutes}
            onChange={(e) => setNewExtraMinutes(e.target.value)}
            className="w-24 px-3 py-2 rounded-full border border-black/10 bg-white text-sm text-right tabular-nums"
            placeholder="min"
          />
          <button className="btn text-xs" onClick={addCustomExtra}>
            + add task
          </button>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {availableExtra.map((t) => (
            <span key={t.id} className="inline-flex items-center gap-1">
              <button
                onClick={() => addExtraEnglish(t)}
                className="btn-ghost text-xs"
              >
                + {t.title}
              </button>
              {t.custom && (
                <button
                  onClick={() => removeCustomExtra(t.id)}
                  className="text-ink/40 hover:text-red-500 text-xs"
                  title="delete custom task"
                >
                  ×
                </button>
              )}
            </span>
          ))}
          {availableExtra.length === 0 && (
            <span className="text-xs text-ink/40">All extra tasks added for today.</span>
          )}
        </div>

        {hasExtraList && (
          <ul className="space-y-2">
            {englishClassActive && englishClassTask && (
              <li className="rounded-2xl border border-black/5 p-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggle(englishClassTask)}
                    className={`w-6 h-6 rounded-full border grid place-items-center transition shrink-0 ${
                      englishClassDone ? 'bg-moss border-moss text-white' : 'border-ink/20'
                    }`}
                  >
                    {englishClassDone ? '✓' : ''}
                  </button>

                  <span className={`flex-1 min-w-0 truncate ${englishClassDone ? 'line-through text-ink/40' : ''}`}>
                    English class
                  </span>

                  <span className="flex items-center gap-1 shrink-0 w-[88px] justify-end">
                    <input
                      type="number"
                      min="0"
                      placeholder="min"
                      value={englishClassMinutes}
                      onChange={(e) => setMinutes(ENGLISH_CLASS_TASK_ID, e.target.value)}
                      className="w-14 px-2 py-1 rounded-full border border-black/10 text-xs tabular-nums text-right bg-white"
                      title="minutes (counts toward IELTS time)"
                    />
                    <span className="text-[10px] text-ink/40">min</span>
                  </span>

                  <span className="text-xs text-gold font-semibold shrink-0 w-16 text-right tabular-nums">
                    +{englishClassTask.xp} XP
                  </span>
                  <span className="text-xs text-ink/50 font-semibold shrink-0">+5 🪙</span>

                  <button
                    onClick={removeEnglishClass}
                    className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                    title="remove English class"
                  >
                    ×
                  </button>
                </div>

                <details className="mt-2">
                  <summary className="text-xs text-ink/50 cursor-pointer">details</summary>
                  <AutoTextarea
                    value={englishClassDetails}
                    onChange={(e) => onSaveLink(key, ENGLISH_CLASS_TASK_ID, { note: e.target.value })}
                    placeholder="homework / what we did in class…"
                    className="mt-1"
                  />
                </details>
              </li>
            )}

            {extraEnglishToday.map((t) => {
              const done = doneIds.includes(t.id)
              return (
                <li key={t.id} className="flex items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-2">
                  <button
                    onClick={() => toggle(t)}
                    className={`w-5 h-5 rounded-full border grid place-items-center shrink-0 ${
                      done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                    }`}
                  >
                    {done ? '✓' : ''}
                  </button>
                  <span className={done ? 'line-through text-ink/40' : 'flex-1'}>
                    {t.title}
                  </span>
                  <span className="text-xs text-gold font-semibold shrink-0">+30 XP</span>
                  <span className="text-xs text-ink/50 font-semibold shrink-0">+5 🪙</span>
                  <button
                    onClick={() => removeExtraEnglish(t.id)}
                    className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                    title="remove"
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {scheduleOpen && (
        <ScheduleModal
          schedule={state.schedule}
          onChange={(sched) => setState((prev) => ({ ...prev, schedule: sched }))}
          onClose={() => setScheduleOpen(false)}
        />
      )}

      {cardCalOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6"
          onClick={() => setCardCalOpen(false)}
        >
          <div
            className="bg-paper rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-4 md:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl">Card review calendar</h2>
              <button onClick={() => setCardCalOpen(false)} className="text-ink/50 hover:text-ink text-2xl leading-none">×</button>
            </div>

            <div className="flex items-center justify-between mb-3">
              <button className="btn-ghost text-xs" onClick={() => setCardMonthOffset((o) => o - 1)}>← prev</button>
              <span className="text-sm font-medium">
                {cardMonthCursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </span>
              <button
                className="btn-ghost text-xs"
                onClick={() => setCardMonthOffset((o) => Math.min(0, o + 1))}
                disabled={cardMonthOffset >= 0}
              >
                next →
              </button>
            </div>

            <p className="text-[10px] text-ink/40 mb-1">
              В клетке: added / reviewed. Клик — подробности.
            </p>

            <div className="grid grid-cols-7 gap-1 text-[10px] text-ink/40 mb-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d} className="text-center">{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: cardMonthDays.firstWd }).map((_, i) => (
                <div key={`e${i}`} />
              ))}
              {Array.from({ length: cardMonthDays.daysInMonth }, (_, i) => {
                const d = new Date(cardMonthDays.y, cardMonthDays.m, i + 1)
                const dateKey = localDateKey(d)
                const addedCount = cardsAddedOnDay(dateKey).length
                const reviewedCount = cardsReviewedOnDay(dateKey).length
                const isSel = selectedCardDay === dateKey
                return (
                  <button
                    key={dateKey}
                    onClick={() => setSelectedCardDay(isSel ? null : dateKey)}
                    className={`h-14 rounded-lg border text-xs flex flex-col items-center justify-center transition ${
                      isSel ? 'border-moss border-2 bg-sage/30' : 'border-black/5 hover:bg-sage/20'
                    }`}
                    title={`${fmtDateKey(dateKey)} — added ${addedCount} / reviewed ${reviewedCount}`}
                  >
                    <span className="text-ink/70 text-[11px]">{i + 1}</span>
                    <span className="tabular-nums text-[10px]">
                      <span className="text-moss font-semibold">{addedCount}</span>
                      <span className="text-ink/30"> / </span>
                      <span className="text-gold font-semibold">{reviewedCount}</span>
                    </span>
                  </button>
                )
              })}
            </div>

            {selectedCardDay && (
              <div className="mt-4 pt-4 border-t border-black/5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg">{fmtDateKey(selectedCardDay)}</h3>
                  <button className="btn-ghost text-xs" onClick={() => addCardForDate(selectedCardDay)}>
                    + card for this day
                  </button>
                </div>

                <div>
                  <div className="text-xs text-ink/50 mb-1">
                    Added on this day ({selectedDayAdded.length})
                  </div>
                  {selectedDayAdded.length === 0 ? (
                    <p className="text-xs text-ink/40">No cards added.</p>
                  ) : (
                    <ul className="space-y-1">
                      {selectedDayAdded.map((c) => (
                        <li key={c.id} className="flex items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-1.5">
                          <span className="w-2 h-2 rounded-full bg-moss shrink-0" />
                          <span className="flex-1 truncate text-ink/80">{cardLabel(c)}</span>
                          <button
                            className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                            onClick={() => removeCollocation(c.id)}
                            title="delete card"
                          >
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <div className="text-xs text-ink/50 mb-1">
                    Reviewed on this day ({selectedDayReviewed.length})
                  </div>
                  {selectedDayReviewed.length === 0 ? (
                    <p className="text-xs text-ink/40">No reviews.</p>
                  ) : (
                    <ul className="space-y-1">
                      {selectedDayReviewed.map((c) => (
                        <li key={c.id} className="flex items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-1.5">
                          <span className="w-2 h-2 rounded-full bg-gold shrink-0" />
                          <span className="flex-1 truncate text-ink/80">{cardLabel(c)}</span>
                          <button
                            className="btn-ghost text-xs"
                            onClick={() => unmarkCardReviewed(c.id)}
                            title="undo reviewed"
                          >
                            undo
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div>
                  <div className="text-xs text-ink/50 mb-1">
                    Missed reviews — should have been reviewed ({selectedDayMissed.length})
                  </div>
                  {selectedDayMissed.length === 0 ? (
                    <p className="text-xs text-ink/40">Nothing missed.</p>
                  ) : (
                    <ul className="space-y-1">
                      {selectedDayMissed.map((c) => (
                        <li key={c.id} className="flex items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-1.5">
                          <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />
                          <span className="flex-1 truncate text-ink/80">{cardLabel(c)}</span>
                          <button
                            className="btn-ghost text-xs"
                            onClick={() => markCardReviewedOnDate(c.id, selectedCardDay)}
                          >
                            reviewed ✓
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}