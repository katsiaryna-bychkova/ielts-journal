import { useEffect, useMemo } from 'react'
import IeltsProgress from '../components/IeltsProgress'
import HabitList from '../components/HabitList'
import XpBar from '../components/XpBar'
import CalendarHeatmap from '../components/CalendarHeatmap'
import DayProgress from '../components/DayProgress'
import RewardShop from '../components/RewardShop'
import HanjinCard from '../components/HanjinCard'
import ThemeFocus from '../components/ThemeFocus'
import { DAILY_SCHOOL, IELTS_DAILY_TASKS } from '../data/tasks'
import { getMockTask, getExtraTask } from '../data/schedule'
import { todayKey } from '../lib/storage'
import { COINS_DAY_FULL, COINS_IELTS_FULL } from '../lib/game'
import { countFullDaysThisMonth } from '../lib/monthStats'

export default function Dashboard({ state, setState }) {
  const key = todayKey()
  const doneIds = state.dayLog[key]?.done ?? []
  const wd = new Date().getDay()

  const ieltsBasicTasks = useMemo(() => IELTS_DAILY_TASKS.filter((t) => !t.extra), [])
  const ieltsExtraTasks = useMemo(() => {
    const dyn = [getMockTask(wd, key), getExtraTask(wd, key)].filter(Boolean)
    return [...IELTS_DAILY_TASKS.filter((t) => t.extra), ...dyn]
  }, [wd, key])

  const ieltsAllTasks = useMemo(
    () => [...ieltsBasicTasks, ...ieltsExtraTasks],
    [ieltsBasicTasks, ieltsExtraTasks]
  )
  const dayTasks = useMemo(() => [...ieltsAllTasks, ...DAILY_SCHOOL], [ieltsAllTasks])

  const doneDayCount = dayTasks.filter((t) => doneIds.includes(t.id)).length
  const totalDayCount = dayTasks.length

  const isIeltsFull = ieltsAllTasks.every((t) => doneIds.includes(t.id))
  const isDayFull = dayTasks.every((t) => doneIds.includes(t.id))

  const claims = state.rewardClaims[key] ?? {}

  useEffect(() => {
    setState((prev) => {
      const cur = prev.rewardClaims[key] ?? {}
      let addedCoins = 0
      const next = { ...cur }
      if (isIeltsFull && !cur.ieltsFull) { next.ieltsFull = true; addedCoins += COINS_IELTS_FULL }
      if (isDayFull && !cur.dayFull) { next.dayFull = true; addedCoins += COINS_DAY_FULL }
      if (addedCoins === 0) return prev
      return {
        ...prev,
        coins: prev.coins + addedCoins,
        rewardClaims: { ...prev.rewardClaims, [key]: next },
        streak: prev.streak + (isDayFull && !cur.dayFull ? 1 : 0),
        lastActiveDate: key,
      }
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isIeltsFull, isDayFull])

  const toggle = (task) => {
    setState((prev) => {
      const log = { ...prev.dayLog }
      const cur = new Set(log[key]?.done ?? [])
      let deltaXp = 0
      let deltaCoins = 0
      if (cur.has(task.id)) {
        cur.delete(task.id); deltaXp = -task.xp; deltaCoins = -(task.coins ?? 0)
      } else {
        cur.add(task.id); deltaXp = task.xp; deltaCoins = task.coins ?? 0
      }
      log[key] = { done: [...cur] }
      return {
        ...prev,
        dayLog: log,
        xp: Math.max(0, prev.xp + deltaXp),
        coins: Math.max(0, prev.coins + deltaCoins),
      }
    })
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
            boughtAt: new Date().toISOString(),
          },
        ],
      }
    })
  }

  const fullDaysThisMonth = countFullDaysThisMonth(state.dayLog)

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

      {/* Прогресс */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <DayProgress
          doneCount={doneDayCount}
          totalCount={totalDayCount}
          claimedToday={!!claims.dayFull}
        />
        <IeltsProgress
          currentBand={state.currentBand}
          stageMinutes={state.stageMinutes}
          stageTargetMinutes={state.stageTargetMinutes}
        />
      </div>

      {/* Основной контент: на мобильном — порядок order-*, на десктопе — прежняя сетка */}
      <div className="flex flex-col gap-4 md:gap-6 lg:grid lg:grid-cols-3 lg:items-start">
        {/* Weekly focus — на мобильном первый */}
        <div className="order-1 lg:order-none lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <ThemeFocus />
        </div>

        {/* Daily tasks — на мобильном второй, на десктопе слева во всю ширину */}
        <div className="order-2 lg:order-none lg:col-span-2 lg:col-start-1 lg:row-start-2">
          <HabitList tasks={DAILY_SCHOOL} doneIds={doneIds} onToggle={toggle} />
        </div>

        {/* Hanjin — на мобильном третий, на десктопе справа вверху */}
        <div className="order-3 lg:order-none lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:row-span-2">
          <HanjinCard />
        </div>

        {/* Reward shop — на мобильном четвёртый, на десктопе справа внизу */}
        <div className="order-4 lg:order-none lg:col-span-1 lg:col-start-3 lg:row-start-2 lg:row-span-2">
          <RewardShop coins={state.coins} purchases={state.purchases} onBuy={buyReward} />
        </div>

        {/* Daily rewards — на мобильном пятый, на десктопе слева вверху */}
        <div className="order-5 lg:order-none lg:col-span-1 lg:col-start-1 lg:row-start-1 card py-4">
          <h3 className="font-display text-lg mb-2">Daily rewards</h3>
          <ul className="space-y-1.5 text-sm">
            <li className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${claims.ieltsFull ? 'bg-moss' : 'bg-sage/50'}`} />
              All IELTS tasks → <b>+{COINS_IELTS_FULL} 🪙</b>
            </li>
            <li className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${claims.dayFull ? 'bg-moss' : 'bg-sage/50'}`} />
              All day tasks → <b>+{COINS_DAY_FULL} 🪙</b>
            </li>
          </ul>
        </div>

        {/* Calendar — на мобильном последний, на десктопе слева внизу */}
        <div className="order-6 lg:order-none lg:col-span-2 lg:col-start-1 lg:row-start-3">
          <CalendarHeatmap dayLog={state.dayLog} />
        </div>
      </div>
    </div>
  )
}