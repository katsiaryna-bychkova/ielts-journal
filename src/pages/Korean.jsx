import { useState } from 'react'
import { getDueItems } from '../lib/spacing'
import { fmtDayMonth } from '../lib/date'

export default function Korean({ state, setState }) {
  const [word, setWord] = useState('')
  const [translation, setTranslation] = useState('')

  const add = () => {
    if (!word.trim()) return
    setState((prev) => ({
      ...prev,
      koreanWords: [
        ...prev.koreanWords,
        {
          id: crypto.randomUUID(),
          text: word.trim(),
          translation: translation.trim(),
          learnedAt: new Date().toISOString(),
          lastReviewedAt: null,
        },
      ],
    }))
    setWord('')
    setTranslation('')
  }

  const markReviewed = (id) => {
    setState((prev) => ({
      ...prev,
      koreanWords: prev.koreanWords.map((x) =>
        x.id === id ? { ...x, lastReviewedAt: new Date().toISOString() } : x
      ),
    }))
  }

  const due = getDueItems(state.koreanWords)

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Korean</h1>
      <p className="text-ink/70 text-sm md:text-base">10 new words a day + spaced repetition.</p>

      <div className="card">
        <div className="flex flex-col md:flex-row gap-2">
          <input
            value={word}
            onChange={(e) => setWord(e.target.value)}
            placeholder="word"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white"
          />
          <input
            value={translation}
            onChange={(e) => setTranslation(e.target.value)}
            placeholder="translation"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white"
          />
          <button className="btn" onClick={add}>Add</button>
        </div>
      </div>

      <div className="card">
        <h3 className="font-display text-xl mb-3">Due for review</h3>
        {due.length === 0 && <p className="text-sm text-ink/50">Nothing due yet.</p>}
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
      </div>
    </div>
  )
}