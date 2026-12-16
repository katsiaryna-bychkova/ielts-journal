import { useState } from 'react'
import { getDueItems } from '../lib/spacing'
import { fmtDayMonth } from '../lib/date'

export default function Korean({ state, setState }) {
  const [word, setWord] = useState('')
  const [translation, setTranslation] = useState('')

  const all = state.koreanWords ?? []
  const due = getDueItems(all)

  const add = () => {
    const w = word.trim()
    if (!w) return
    setState((prev) => ({
      ...prev,
      koreanWords: [
        ...(prev.koreanWords ?? []),
        {
          id: crypto.randomUUID(),
          text: w,
          translation: translation.trim(),
          learnedAt: new Date().toISOString(),
          lastReviewedAt: null,
        },
      ],
    }))
    setWord('')
    setTranslation('')
  }

  const update = (id, patch) => {
    setState((prev) => ({
      ...prev,
      koreanWords: (prev.koreanWords ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
    }))
  }

  const remove = (id) => {
    setState((prev) => ({
      ...prev,
      koreanWords: (prev.koreanWords ?? []).filter((x) => x.id !== id),
    }))
  }

  const markReviewed = (id) => update(id, { lastReviewedAt: new Date().toISOString() })

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <div className="flex items-baseline justify-between">
        <h1 className="font-display text-3xl md:text-4xl">Korean</h1>
        <span className="text-xs text-ink/50">
          <b className="text-ink">{all.length}</b> words learned
        </span>
      </div>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-2">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="word"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <input
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="translation"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <button className="btn text-xs" onClick={add}>Add</button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-display text-xl mb-3">Due for review</h3>
        {due.length === 0 ? (
          <p className="text-sm text-ink/50">Nothing due yet.</p>
        ) : (
          <ul className="space-y-2">
            {due.map((w) => (
              <li key={w.id} className="flex items-center gap-2 text-sm">
                <span className="w-2 h-2 rounded-full bg-gold" />
                <span className="w-14 shrink-0 text-ink/60">{fmtDayMonth(w.learnedAt)}</span>
                <b>{w.text}</b>
                {w.translation && <span>— {w.translation}</span>}
                <span className="text-ink/50">({w.reason})</span>
                <button className="ml-auto btn-ghost text-xs" onClick={() => markReviewed(w.id)}>
                  reviewed ✓
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 className="font-display text-xl mb-3">All words ({all.length})</h3>
        {all.length === 0 ? (
          <p className="text-sm text-ink/50">No words yet.</p>
        ) : (
          <ul className="space-y-2">
            {all.map((w) => (
              <li key={w.id} className="flex flex-wrap items-center gap-2 text-sm border border-black/5 rounded-xl px-3 py-2">
                <input
                  value={w.text}
                  onChange={(e) => update(w.id, { text: e.target.value })}
                  className="flex-1 min-w-[120px] px-3 py-1.5 rounded-full border border-black/10 text-sm bg-white"
                />
                <input
                  value={w.translation ?? ''}
                  onChange={(e) => update(w.id, { translation: e.target.value })}
                  className="flex-1 min-w-[120px] px-3 py-1.5 rounded-full border border-black/10 text-sm bg-white"
                />
                <span className="text-[10px] text-ink/40">{fmtDayMonth(w.learnedAt)}</span>
                <button
                  onClick={() => remove(w.id)}
                  className="text-ink/40 hover:text-red-500 text-lg leading-none"
                  title="delete"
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