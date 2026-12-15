import { levelFromXp } from '../lib/game'

export default function XpBar({ xp }) {
  const { level, intoLevel, need } = levelFromXp(xp)
  const pct = (intoLevel / need) * 100
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-full bg-moss text-white grid place-items-center font-semibold">
        {level}
      </div>
      <div className="flex-1">
        <div className="flex justify-between text-xs text-ink/60">
          <span>Level {level}</span>
          <span>{intoLevel} / {need} XP</span>
        </div>
        <div className="h-2 bg-sage/40 rounded-full overflow-hidden mt-1">
          <div className="h-full bg-gold" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}