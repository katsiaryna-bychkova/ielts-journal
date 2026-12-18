import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { REWARDS } from '../lib/game'
import { fmtDayMonthYear } from '../lib/date'

export default function Purchases({ state, setState }) {
  const [offset, setOffset] = useState(0)
  const [openId, setOpenId] = useState(null)

  const cursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + offset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [offset])

  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const purchases = state.purchases ?? []

  const inMonth = purchases.filter((p) => {
    const d = new Date(p.boughtAt)
    return d.getFullYear() === y && d.getMonth() === m
  })

  const sorted = [...inMonth].sort((a, b) => (a.boughtAt < b.boughtAt ? 1 : -1))

  // Сводка по rewardId за месяц
  const summary = useMemo(() => {
    const map = new Map()
    for (const p of inMonth) {
      const key = p.rewardId ?? p.title
      const cur = map.get(key) ?? { title: p.title, count: 0, coins: 0 }
      cur.count += 1
      cur.coins += p.cost ?? 0
      map.set(key, cur)
    }
    return [...map.values()].sort((a, b) => b.count - a.count)
  }, [inMonth])

  const updateDetails = (id, details) => {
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

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-3xl md:text-4xl">Purchases</h1>
        <Link to="/" className="btn-ghost text-xs">← Back home</Link>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => o - 1)}>← prev</button>
          <h2 className="font-display text-xl">{monthLabel}</h2>
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => Math.min(0, o + 1))}>next →</button>
        </div>

        <h3 className="text-xs text-ink/50 mb-2">Summary this month</h3>
        {summary.length === 0 ? (
          <p className="text-sm text-ink/50">No purchases this month.</p>
        ) : (
          <ul className="space-y-1">
            {summary.map((s) => (
              <li key={s.title} className="flex items-center gap-3 text-sm">
                <span className="flex-1">{s.title}</span>
                <span className="text-ink/50 tabular-nums">×{s.count}</span>
                <span className="text-ink/50 tabular-nums w-16 text-right">−{s.coins} 🪙</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 className="font-display text-xl mb-3">All purchases in {monthLabel}</h3>
        {sorted.length === 0 ? (
          <p className="text-sm text-ink/50">Nothing here.</p>
        ) : (
          <ul className="space-y-2">
            {sorted.map((p) => {
              const open = openId === p.id
              const reward = REWARDS.find((r) => r.id === p.rewardId)
              return (
                <li key={p.id} className="border border-black/5 rounded-xl px-3 py-2 text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-lg w-6 shrink-0">{reward?.emoji ?? '🪙'}</span>
                    <span className="flex-1 min-w-0">{p.title}</span>
                    <span className="text-xs text-ink/50 shrink-0">{fmtDayMonthYear(p.boughtAt)}</span>
                    <span className="text-xs text-ink/50 tabular-nums shrink-0">−{p.cost} 🪙</span>
                    <button
                      onClick={() => setOpenId(open ? null : p.id)}
                      className="text-ink/40 hover:text-ink text-xs shrink-0"
                      title="details"
                    >
                      details
                    </button>
                    <button
                      onClick={() => removePurchase(p.id)}
                      className="text-ink/40 hover:text-red-500 text-lg leading-none shrink-0"
                      title="delete purchase"
                    >
                      ×
                    </button>
                  </div>
                  {open && (
                    <input
                      defaultValue={p.details ?? ''}
                      placeholder="details (series name, season, what snack…)"
                      onBlur={(e) => updateDetails(p.id, e.target.value)}
                      className="mt-2 w-full px-3 py-1.5 rounded-full border border-black/10 text-xs bg-white"
                    />
                  )}
                  {!open && p.details && (
                    <p className="text-xs text-ink/60 mt-1 pl-9 whitespace-pre-wrap">{p.details}</p>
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