import { useEffect, useState } from 'react'

const STORAGE_KEY = 'korean-popup-state'
const MAX_PER_DAY = 3

function getTodayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function loadPopupState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { date: getTodayStr(), count: 0 }
    const data = JSON.parse(raw)
    if (data.date !== getTodayStr()) return { date: getTodayStr(), count: 0 }
    return data
  } catch {
    return { date: getTodayStr(), count: 0 }
  }
}

function savePopupState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {}
}

function normalize(s) {
  return (s || '').trim().toLowerCase()
}

export default function KoreanPopUp({ words }) {
  const [popup, setPopup] = useState(null)
  const [dir, setDir] = useState('kr-ru')
  const [answer, setAnswer] = useState('')
  const [checked, setChecked] = useState(null)
  const [round, setRound] = useState(0)

  useEffect(() => {
    if (!words || words.length === 0) return

    const state = loadPopupState()
    if (state.count >= MAX_PER_DAY) return

    const delay = 5000 + Math.random() * 35000

    const timer = setTimeout(() => {
      const current = loadPopupState()
      if (current.count >= MAX_PER_DAY) return

      const randomWord = words[Math.floor(Math.random() * words.length)]
      const randomDir = Math.random() < 0.5 ? 'kr-ru' : 'ru-kr'

      setDir(randomDir)
      setPopup(randomWord)
      setAnswer('')
      setChecked(null)

      const next = { date: getTodayStr(), count: current.count + 1 }
      savePopupState(next)
    }, delay)

    return () => clearTimeout(timer)
  }, [words, round])

  if (!popup) return null

  const question = dir === 'kr-ru' ? popup.text : popup.translation
  const correct = dir === 'kr-ru' ? popup.translation : popup.text
  const langFrom = dir === 'kr-ru' ? '🇰🇷' : '🇷🇺'
  const langTo = dir === 'kr-ru' ? '🇷🇺' : '🇰🇷'

  const checkAnswer = () => {
    const isCorrect = normalize(answer) === normalize(correct)
    setChecked(isCorrect)
  }

  const closePopup = () => {
    setPopup(null)
    setAnswer('')
    setChecked(null)
    setRound((r) => r + 1) // перезапускаем таймер
  }

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 animate-fade-in">
      <div className="card max-w-xs shadow-lg border border-black/10 p-4 relative">
        <button
          onClick={closePopup}
          className="absolute top-2 right-3 text-ink/40 hover:text-ink text-lg leading-none"
          aria-label="close"
        >
          ×
        </button>
        <p className="text-xs text-ink/50 mb-1">
          {langFrom} → {langTo} · quick review
        </p>
        <p className="text-lg font-display text-moss mb-2">{question}</p>

        {checked === null ? (
          <>
            <input
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') checkAnswer() }}
              placeholder="your answer…"
              className="w-full px-3 py-2 rounded-full border border-black/10 text-sm mb-2"
              autoFocus
            />
            <button onClick={checkAnswer} className="btn-ghost text-xs w-full">
              check
            </button>
          </>
        ) : (
          <>
            <p className={`text-sm font-medium mb-2 ${checked ? 'text-moss' : 'text-red-600'}`}>
              {checked ? '✓ Correct!' : '✗ Not quite'}
            </p>
            <p className="text-sm text-ink/70">
              Correct answer: <b>{correct}</b>
            </p>
            <button onClick={closePopup} className="btn-ghost text-xs mt-3 w-full">
              close
            </button>
          </>
        )}
      </div>
    </div>
  )
}