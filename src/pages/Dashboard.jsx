import { useEffect, useMemo, useState } from 'react'
import IeltsProgress from '../components/IeltsProgress'
import HabitList from '../components/HabitList'
import XpBar from '../components/XpBar'
import CalendarHeatmap from '../components/CalendarHeatmap'
import DayProgress from '../components/DayProgress'
import RewardShop from '../components/RewardShop'
import HanjinCard from '../components/HanjinCard'
import HanjinQuote from '../components/HanjinQuote'
import ThemeFocus from '../components/ThemeFocus'
import ImportantToday from '../components/ImportantToday'
import DayModal from './DayModal'
import { DAILY_SCHOOL, IELTS_DAILY_TASKS } from '../data/tasks'
import { getTodayScheduleTasks, getTodayExtraEnglishTasks } from '../data/schedule'
import { todayKey, syncIeltsBasic } from '../lib/storage'
import { COINS_DAY_FULL, COINS_IELTS_FULL, COINS_LEVEL_UP, levelFromXp } from '../lib/game'
import { countFullDaysThisMonth, totalMinutesDone, getHomeworkTask } from '../lib/monthStats'

const COINS_TASK = 1
const COINS_EXTRA_FULL = 10
const COINS_SCHEDULED_FULL = 10
const COINS_LIFE_FULL = 10

export default function Dashboard({ state, setState }) {
  const key = todayKey()
  const doneIds = state.dayLog[key]?.done ?? []
  const wd = new Date().getDay()
  const [openDay, setOpenDay] = useState(null)

  const ieltsBasicTasks = useMemo(() => IELTS_DAILY_TASKS.filter((t) => !t.extra), [])
  const extraEnglishToday = useMemo(
    () => getTodayExtraEnglishTasks(key, state),
    [key, state.extraEnglishToday]
  )
  const scheduledTasks = useMemo(
    () => getTodayScheduleTasks(wd, key, state.schedule),
    [wd, key, state.schedule]
  )
  const homeworkTask = useMemo(
    () => getHomeworkTask(key, state),
    [key, state.homework]
  )

  const englishTasks = useMemo(() => [
    ...ieltsBasicTasks,
    ...IELTS_DAILY_TASKS.filter((t) => t.extra),
    ...scheduledTasks,
    ...extraEnglishToday,
    ...(homeworkTask ? [homeworkTask] : []),
  ], [ieltsBasicTasks, scheduledTasks, extraEnglishToday, homeworkTask])

  const dayTasks = useMemo(() => [...englishTasks, ...DAILY_SCHOOL], [englishTasks])

  const doneDayCount = dayTasks.filter((t) => doneIds.includes(t.id)).length
  const totalDayCount = dayTasks.length

  const isIeltsFull = englishTasks.every((t) => doneIds.includes(t.id))
  const isDayFull = dayTasks.every((t) => doneIds.includes(t.id))

  const extraTasks = useMemo(() => IELTS_DAILY_TASKS.filter((t) => t.extra), [])
  const isExtraFull = extraTasks.length > 0 && extraTasks.every((t) => doneIds.includes(t.id))
  const isScheduledFull = scheduledTasks.length > 0 && scheduledTasks.every((t) => doneIds.includes(t.id))

  const claims = state.rewardClaims[key] ?? {}

  const todayCareerMin = (state.careerLog?.[key]?.entries ?? []).reduce((s, e) => s + (e.minutes ?? 0), 0)
  const todayAdmissionMin = (state.admissionLog?.[key]?.entries ?? []).reduce((s, e) => s + (e.minutes ?? 0), 0)
  const isCareerFull = todayCareerMin >= 180
  const isAdmissionFull = todayAdmissionMin >= 180

  const mockScores = state.mockScores ?? {}
  const allScores = []
  for (const day of Object.values(mockScores)) {
    for (const v of Object.values(day ?? {})) {
      if (typeof v === 'number') allScores.push(v)
    }
  }
  const mockAverage = allScores.length > 0
    ? allScores.reduce((s, v) => s + v, 0) / allScores.length
    : null

  const hoursDone = totalMinutesDone(state.timeLog, state.dayLog, state.schedule, state) / 60

  useEffect(() => {
    setState((prev) => {
      const { level } = levelFromXp(prev.xp)
      const rewarded = prev.levelRewarded ?? 1
      if (level <= rewarded) return prev
      const diff = level - rewarded
      return {
        ...prev,
        coins: prev.coins + diff * COINS_LEVEL_UP,
        levelRewarded: level,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.xp])

  useEffect(() => {
    setState((prev) => {
      const cur = prev.rewardClaims[key] ?? {}
      let added = 0
      const next = { ...cur }

      if (isIeltsFull && !cur.ieltsFull) { next.ieltsFull = true; added += COINS_IELTS_FULL }
      if (isDayFull && !cur.dayFull) { next.dayFull = true; added += COINS_DAY_FULL }
      if (isExtraFull && !cur.extraFull) { next.extraFull = true; added += COINS_EXTRA_FULL }
      if (isScheduledFull && !cur.scheduledFull) { next.scheduledFull = true; added += COINS_SCHEDULED_FULL }
      if (isCareerFull && !cur.careerFull) { next.careerFull = true; added += COINS_LIFE_FULL }
      if (isAdmissionFull && !cur.admissionFull) { next.admissionFull = true; added += COINS_LIFE_FULL }

      if (added === 0) return prev

      return {
        ...prev,
        coins: prev.coins + added,
        rewardClaims: { ...prev.rewardClaims, [key]: next },
        streak: prev.streak + (isDayFull && !cur.dayFull ? 1 : 0),
        lastActiveDate: key,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIeltsFull, isDayFull, isExtraFull, isScheduledFull, isCareerFull, isAdmissionFull])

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
      const allTasks = [...dayTasks, ...IELTS_DAILY_TASKS]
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

      const rewarded = { ...(prev.dailySchoolReward ?? {}) }
      const todayRewarded = new Set(rewarded[key] ?? [])
      const schoolIds = DAILY_SCHOOL.map((t) => t.id)
      let extraSchoolCoins = 0

      if (schoolIds.includes(task.id)) {
        const nowFull = DAILY_SCHOOL.every((t) => cur.has(t.id))
        const wasFull = DAILY_SCHOOL.every((t) => before.has(t.id))
        if (!wasFull && !nowFull && cur.has(task.id) && !todayRewarded.has(task.id)) {
          extraSchoolCoins += COINS_TASK
          todayRewarded.add(task.id)
        }
      }
      rewarded[key] = [...todayRewarded]

      // снапшот английских задач дня — для стабильного подсчёта часов
      const snapshot = englishTasks.map((t) => ({
        id: t.id,
        title: t.title,
        defaultMinutes: t.defaultMinutes ?? t.minutes ?? 0,
        xp: t.xp,
        coins: t.coins ?? 0,
      }))

      log[key] = { done: [...cur], tasks: snapshot }
      return {
        ...prev,
        dayLog: log,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins + extraSchoolCoins),
        basicAutoMarked: { ...(prev.basicAutoMarked ?? {}), [key]: autoMarked },
        dailySchoolReward: rewarded,
      }
    })
  }

  const toggleTaskDone = (id) => {
    setState((prev) => ({
      ...prev,
      tasks: (prev.tasks ?? []).map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }))
  }

  const buyReward = (reward) => {
    setState((prev) => {
      if (prev.coins < reward.cost) return prev
      return {
        ...prev,
        coins: prev.coins - reward.cost,
        purchases: [
          ...prev.purchases,
          {
            id: crypto.randomUUID(),
            rewardId: reward.id,
            title: reward.title,
            cost: reward.cost,
            details: '',
            boughtAt: new Date().toISOString(),
          },
        ],
      }
    })
  }

  const updatePurchaseDetails = (id, details) => {
    setState((prev) => ({
      ...prev,
      purchases: (prev.purchases ?? []).map((p) =>
        p.id === id ? { ...p, details } : p
      ),
    }))
  }

  const removePurchase = (id) => {
    setState((prev) => {
      const target = (prev.purchases ?? []).find((p) => p.id === id)
      if (!target) return prev
      return {
        ...prev,
        coins: prev.coins + (target.cost ?? 0),
        purchases: (prev.purchases ?? []).filter((p) => p.id !== id),
      }
    })
  }

  const fullDaysThisMonth = countFullDaysThisMonth(state.dayLog, new Date(), state.schedule, state)

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div>
          <p className="text-ink/60 text-sm">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
          <h1 className="font-display text-3xl md:text-4xl">Good day, Rina</h1>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-paper border border-black/5 text-sm">
            <span className="font-display text-lg text-moss">{fullDaysThisMonth}</span>
            <span>🔥 days this month</span>
          </div>
          <div className="flex-1 md:w-72"><XpBar xp={state.xp} /></div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <DayProgress
          doneCount={doneDayCount}
          totalCount={totalDayCount}
          claimedToday={!!claims.dayFull}
          ieltsClaimed={!!claims.ieltsFull}
        />
        <IeltsProgress mockAverage={mockAverage} hoursDone={hoursDone} />
      </div>

      <div className="flex flex-col gap-4 md:gap-6 lg:hidden">
        <ThemeFocus />
        <ImportantToday tasks={state.tasks} recurring={state.recurring} onToggle={toggleTaskDone} />
        <HabitList tasks={DAILY_SCHOOL} doneIds={doneIds} onToggle={toggle} />
        <HanjinCard />
        <HanjinQuote />
        <RewardShop
          coins={state.coins}
          purchases={state.purchases}
          onBuy={buyReward}
          onUpdateDetails={updatePurchaseDetails}
          onRemove={removePurchase}
        />
        <CalendarHeatmap dayLog={state.dayLog} schedule={state.schedule} state={state} onOpenDay={setOpenDay} />
      </div>

      <div className="hidden lg:grid lg:grid-cols-3 lg:gap-6 lg:items-start">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <ImportantToday tasks={state.tasks} recurring={state.recurring} onToggle={toggleTaskDone} />
            <ThemeFocus />
          </div>
          <HabitList tasks={DAILY_SCHOOL} doneIds={doneIds} onToggle={toggle} />
          <HanjinQuote />
          <CalendarHeatmap dayLog={state.dayLog} schedule={state.schedule} state={state} onOpenDay={setOpenDay} />
        </div>
        <aside className="space-y-6">
          <HanjinCard />
          <RewardShop
            coins={state.coins}
            purchases={state.purchases}
            onBuy={buyReward}
            onUpdateDetails={updatePurchaseDetails}
            onRemove={removePurchase}
          />
        </aside>
      </div>

      {openDay && (
        <DayModal dateKey={openDay} state={state} setState={setState} onClose={() => setOpenDay(null)} />
      )}
    </div>
  )
}