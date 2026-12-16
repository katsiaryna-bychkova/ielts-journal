import { useMemo, useState } from 'react'
import TaskList from '../components/TaskList'
import ScheduleModal from '../components/ScheduleModal'
import { IELTS_DAILY_TASKS, DAILY_SCHOOL, REVIEW_HINT } from '../data/tasks'
import { getTodayScheduleTasks } from '../data/schedule'
import { getCurrentTheme } from '../data/themes'
import { getDueItems, getReviewInfo } from '../lib/spacing'
import { todayKey, addCollocation, markCollocationReviewed, setTaskLink, syncIeltsBasic } from '../lib/storage'
import { fmtDayMonth, fmtDateKey } from '../lib/date'
import {
  countFullIeltsDaysThisMonth,
  dayMinutesDone, dayMinutesPlanned,
  weekMinutesDone, monthMinutesDone, totalMinutesDone,
  fmtDuration,
} from '../lib/monthStats'

export default function Ielts({ state, setState }) {
  const key = todayKey()
  const weekday = new Date().getDay()
  const doneIds = state.dayLog[key]?.done ?? []

  const [scheduleOpen, setScheduleOpen] = useState(false)

  const scheduledTasks = getTodayScheduleTasks(weekday, key, state.schedule)

  const { theme, isReview } = getCurrentTheme()
  const themeLabel = isReview ? 'review' : theme.title

  const fullIeltsDays = countFullIeltsDaysThisMonth(state.dayLog, new Date(), state.schedule)

  const allTasks = useMemo(() => [
    ...IELTS_DAILY_TASKS,
    ...scheduledTasks,
    ...DAILY_SCHOOL,
  ], [scheduledTasks])

  const toggle = (task) => {
    setState((prev) => {
      const log = { ...prev.dayLog }
      const before = new Set(log[key]?.done ?? [])
      const cur = new Set(before)
      const autoMarkedBefore = prev.basicAutoMarked?.[key] ?? []

      if (cur.has(task.id)) cur.delete(task.id)
      else cur.add(task.id)

      const { autoMarked } = syncIeltsBasic(cur, task, autoMarkedBefore)

      let deltaXp = 0
      let deltaCoins = 0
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

      log[key] = { done: [...cur] }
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

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
        <h1 className="font-display text-3xl md:text-4xl">IELTS</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper border border-black/5 text-sm">
            <span className="font-display text-lg text-moss">{fullIeltsDays}</span>
            <span>🔥 full IELTS days this month</span>
          </div>
          <button className="btn-ghost text-xs" onClick={() => setScheduleOpen(true)}>
            Schedule
          </button>
        </div>
      </div>

      <p className="text-ink/70 text-sm md:text-base">
        Basics every day, extras by schedule, mock by weekday.
        <span className="ml-2 text-xs text-ink/50">{REVIEW_HINT}</span>
      </p>

      <div className="card py-4">
        <h3 className="font-display text-lg mb-2">Time on IELTS</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
          <div>
            <span className="text-ink/50 text-xs block">Today</span>
            <b>{fmtDuration(dayMinutesDone(now, state.timeLog, state.dayLog, state.schedule))}</b>
            <span className="text-ink/40"> / {fmtDuration(dayMinutesPlanned(now, state.timeLog, state.schedule))}</span>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">This week</span>
            <b>{fmtDuration(weekMinutesDone(now, state.timeLog, state.dayLog, state.schedule))}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">This month</span>
            <b>{fmtDuration(monthMinutesDone(now, state.timeLog, state.dayLog, state.schedule))}</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Total</span>
            <b>{fmtDuration(totalMinutesDone(state.timeLog, state.dayLog, state.schedule))}</b>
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

      {scheduledTasks.length > 0 && (
        <TaskList
          title="Scheduled for today"
          tasks={scheduledTasks}
          doneIds={doneIds}
          onToggle={toggle}
          links={state.links}
          dateKey={key}
          onSaveLink={onSaveLink}
          timeLog={state.timeLog}
          onSetMinutes={setMinutes}
        />
      )}

      <div className="card">
        <div className="flex items-baseline justify-between">
          <h3 className="font-display text-xl">Collocations: spaced repetition</h3>
          <span className="text-xs text-ink/50">total cards: {totalCards}</span>
        </div>
        <p className="text-xs text-ink/50 mt-1">
          You keep the cards yourself. Here we only track dates: when learned and when to review.
        </p>

        {dueCollocations.length === 0 && <p className="text-sm text-ink/50 mt-3">No reviews today.</p>}

        <ul className="mt-3 space-y-2">
          {dueCollocations.map((c) => (
            <li key={c.id} className="flex items-center gap-3 text-sm border border-black/5 rounded-xl px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-gold" />
              <span className="text-ink/80 w-14 shrink-0">{fmtDayMonth(c.learnedAt)}</span>
              <span className="text-ink/50">— {c.reason}</span>
              <button className="ml-auto btn-ghost text-xs" onClick={() => onMarkCollocationReviewed(c.id)}>
                reviewed ✓
              </button>
            </li>
          ))}
        </ul>

        {state.collocations.length > 0 && (
          <details className="mt-4">
            <summary className="text-xs text-ink/50 cursor-pointer">show all cards and status</summary>
            <ul className="mt-2 space-y-1">
              {state.collocations
                .map((c) => ({ c, info: getReviewInfo(c.learnedAt, c.lastReviewedAt) }))
                .sort((a, b) => (a.c.learnedAt < b.c.learnedAt ? 1 : -1))
                .map(({ c, info }) => (
                  <li key={c.id} className="text-xs flex gap-3">
                    <span className="w-14 shrink-0">{fmtDayMonth(c.learnedAt)}</span>
                    <span className={info.due ? 'text-gold font-semibold' : 'text-ink/50'}>{info.reason}</span>
                  </li>
                ))}
            </ul>
          </details>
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

      {scheduleOpen && (
        <ScheduleModal
          schedule={state.schedule}
          onChange={(sched) => setState((prev) => ({ ...prev, schedule: sched }))}
          onClose={() => setScheduleOpen(false)}
        />
      )}
    </div>
  )
}