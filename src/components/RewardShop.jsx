import { useState } from 'react'
import { Link } from 'react-router-dom'
import { REWARDS } from '../lib/game'
import { fmtDayMonth } from '../lib/date'
import { todayKey } from '../lib/storage'

export default function RewardShop({ coins, purchases, onBuy, onUpdateDetails, onRemove }) {
  const [openId, setOpenId] = useState(null)

  const today = todayKey()
  const todayPurchases = (purchases ?? [])
    .filter((p) => (p.boughtAt ?? '').slice(0, 10) === today)
    .sort((a, b) => (a.boughtAt < b.boughtAt ? 1 : -1))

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

      <div className="mt-4 pt-3 border-t border-black/5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-ink/50">Today</span>
          <Link to="/purchases" className="text-xs text-moss underline">
            All purchases →
          </Link>
        </div>

        {todayPurchases.length === 0 ? (
          <p className="text-xs text-ink/40">Nothing bought today.</p>
        ) : (
          <ul className="space-y-1">
            {todayPurchases.map((p) => {
              const open = openId === p.id
              return (
                <li key={p.id} className="text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-14 shrink-0 text-ink/50">{fmtDayMonth(p.boughtAt)}</span>
                    <span className="flex-1 min-w-0 truncate">{p.title}</span>
                    <span className="text-ink/50 tabular-nums shrink-0">−{p.cost} 🪙</span>
                    <button
                      onClick={() => setOpenId(open ? null : p.id)}
                      className="text-ink/40 hover:text-ink shrink-0"
                      title="details"
                    >
                      ⋯
                    </button>
                    <button
                      onClick={() => onRemove?.(p.id)}
                      className="text-ink/40 hover:text-red-500 shrink-0"
                      title="delete purchase"
                    >
                      ×
                    </button>
                  </div>
                  {open && (
                    <input
                      defaultValue={p.details ?? ''}
                      placeholder="e.g. series name / season / what snack…"
                      onBlur={(e) => onUpdateDetails?.(p.id, e.target.value)}
                      className="mt-1 w-full px-3 py-1.5 rounded-full border border-black/10 text-xs bg-white"
                    />
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}