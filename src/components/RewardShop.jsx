import { REWARDS } from '../lib/game'
import { fmtDayMonth } from '../lib/date'

export default function RewardShop({ coins, purchases, onBuy }) {
  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-3">
        <h3 className="font-display text-xl">Reward shop</h3>
        <span className="text-lg font-display text-ink/60 tabular-nums">{coins} 🪙</span>
      </div>

      <ul className="space-y-2">
        {REWARDS.map((r) => {
          const canAfford = coins >= r.cost
          return (
            <li key={r.id} className="flex items-center gap-3">
              <span className="text-xl w-7 shrink-0">{r.emoji}</span>
              <span className="text-sm flex-1 min-w-0">{r.title}</span>
              <span className="text-xs text-ink/50 font-semibold tabular-nums w-12 text-right shrink-0">
                {r.cost} 🪙
              </span>
              <button
                disabled={!canAfford}
                onClick={() => onBuy(r)}
                className={`btn-ghost text-xs w-16 shrink-0 ${!canAfford ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                buy
              </button>
            </li>
          )
        })}
      </ul>

      {purchases.length > 0 && (
        <details className="mt-4">
          <summary className="text-xs text-ink/50 cursor-pointer">bought ({purchases.length})</summary>
          <ul className="mt-2 space-y-1">
            {purchases
              .slice()
              .sort((a, b) => (a.boughtAt < b.boughtAt ? 1 : -1))
              .map((p) => (
                <li key={p.id} className="text-xs flex gap-3">
                  <span className="w-14 shrink-0 text-ink/50">{fmtDayMonth(p.boughtAt)}</span>
                  <span>{p.title}</span>
                  <span className="text-ink/50 tabular-nums">−{p.cost} 🪙</span>
                </li>
              ))}
          </ul>
        </details>
      )}
    </div>
  )
}