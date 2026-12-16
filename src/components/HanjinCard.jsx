import { useEffect, useState } from 'react'

const WIDGET_URL =
  'https://widgets.pinterest.com/v3/pidgets/boards/katrinakate33/hyunjin/pins/'

const CACHE_KEY = 'hanjin-daily-pin'

function getTodayStr() {
  return new Date().toISOString().slice(0, 10)
}

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch { return null }
}

function saveCache(data) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)) } catch {}
}

export default function HanjinCard() {
  const cached = loadCache()
  const isFreshToday = cached?.date === getTodayStr()

  const [pin, setPin] = useState(isFreshToday ? cached : null)
  const [loading, setLoading] = useState(!isFreshToday)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isFreshToday) return

    let cancelled = false
    async function loadPins() {
      try {
        const res = await fetch(WIDGET_URL)
        const data = await res.json()

        const pins = data?.data?.pins ?? []
        if (pins.length === 0) {
          setError('no pins')
          return
        }

        const dayNumber = Math.floor(Date.now() / 86400000)
        const chosen = pins[dayNumber % pins.length]

        // В ответе виджета есть только 236x и 564x — берём 564x
        const img =
          chosen.images?.['564x']?.url ||
          chosen.images?.['236x']?.url ||
          chosen.images?.originals?.url ||
          ''

        if (!cancelled && img) {
          const cacheData = {
            id: chosen.id,
            link: `https://www.pinterest.com/pin/${chosen.id}/`,
            img,
            date: getTodayStr(),
          }
          saveCache(cacheData)
          setPin(cacheData)
        } else if (!cancelled) {
          setError('no image')
        }
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    loadPins()
    return () => { cancelled = true }
  }, [])

  if (loading) return <div className="card"><p className="text-sm text-ink/60">Loading…</p></div>
  if (error || !pin) return <div className="card"><p className="text-sm text-ink/60">Failed to load photo.</p></div>

  return (
    <div className="card overflow-hidden p-0">
      <a href={pin.link} target="_blank" rel="noreferrer" className="block" title="Open in Pinterest">
        <img src={pin.img} alt="Hyunjin" className="w-full h-auto block" loading="lazy" />
      </a>
    </div>
  )
}