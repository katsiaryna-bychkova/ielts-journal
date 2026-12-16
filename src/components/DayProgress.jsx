import { COINS_DAY_FULL, COINS_IELTS_FULL } from '../lib/game'

export default function DayProgress({ doneCount, totalCount, claimedToday, ieltsClaimed }) {
  const pct = totalCount === 0 ? 0 : Math.min(100, Math.round((doneCount / totalCount) * 100))
  const full = doneCount >= totalCount && totalCount > 0

  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-2xl">Day productivity</h2>
        <span className="text-2xl font-display text-moss">{pct}%</span>
      </div>
      <div className="mt-4 h-4 bg-sage/40 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: full ? '#d6a63c' : '#3f5a34' }}
        />
      </div>
      <div className="flex justify-between text-xs text-ink/60 mt-2">
        <span>{doneCount} of {totalCount} tasks</span>
        <span>
          {claimedToday
            ? `day closed ✓`
            : `close all — earn coins +${COINS_DAY_FULL} 🪙`}
        </span>
      </div>
      <div className="flex justify-between text-xs text-ink/60 mt-1">
        <span>All IELTS tasks →</span>
        <span>
          +{COINS_IELTS_FULL} 🪙 {ieltsClaimed ? '✓' : ''}
        </span>
      </div>
      {full && (
        <p className="text-sm text-moss mt-3 font-medium">Day closed. Great job, Rina.</p>
      )}
    </div>
  )
}