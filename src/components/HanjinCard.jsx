import { useEffect, useState } from 'react'

const RSS_URL = '/pinterest-rss'
const CACHE_KEY = 'hanjin-daily-pin'

function decodeHtml(s) {
  return s
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&amp;', '&')
}

function getTodayStr() {
  return new Date().toISOString().slice(0, 10)
}

function loadCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    return data
  } catch {
    return null
  }
}

function saveCache(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
  } catch {}
}

export default function HanjinCard() {
  const cached = loadCache()
  const isFreshToday = cached?.date === getTodayStr()

  // Если есть свежий кеш на сегодня — сразу показываем, без запроса
  const [pin, setPin] = useState(isFreshToday ? cached : null)
  const [loading, setLoading] = useState(!isFreshToday)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isFreshToday) return

    let cancelled = false

    async function loadPins() {
      try {
        const res = await fetch(RSS_URL)
        const xml = await res.text()

        const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])

        const parsed = items
          .map((item) => {
            const linkMatch = item.match(/<link>([\s\S]*?)<\/link>/)
            const descMatch = item.match(/<description>([\s\S]*?)<\/description>/)
            const link = linkMatch?.[1]?.trim() || ''
            const descDecoded = decodeHtml(descMatch?.[1] || '')
            const imgMatch = descDecoded.match(/<img[^>]+src="([^"]+)"/)
            let img = imgMatch?.[1]?.trim() || ''
            img = img.replace('/236x/', '/736x/')
            const idMatch = link.match(/\/pin\/([A-Za-z0-9_-]+)\//)
            return { id: idMatch?.[1] || null, link, img }
          })
          .filter((p) => p.id && p.img)

        const dayNumber = Math.floor(Date.now() / 86400000)
        const chosen = parsed.length > 0 ? parsed[dayNumber % parsed.length] : null

        if (!cancelled && chosen) {
          const cacheData = { ...chosen, date: getTodayStr() }
          saveCache(cacheData)
          setPin(cacheData)
        } else if (!cancelled) {
          setError(`items=${items.length}, parsed=0`)
        }
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadPins()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Фолбэк: если сегодня не загрузилось, но есть вчерашний кеш — показываем его
  if (loading) {
    if (cached) {
      return (
        <div className="card overflow-hidden p-0">
          <a href={cached.link} target="_blank" rel="noreferrer" className="block">
            <img src={cached.img} alt="Hyunjin" className="w-full h-auto block" loading="lazy" />
          </a>
        </div>
      )
    }
    return <div className="card"><p className="text-sm text-ink/60">Загружаю…</p></div>
  }

  if (error || !pin) {
    if (cached) {
      return (
        <div className="card overflow-hidden p-0">
          <a href={cached.link} target="_blank" rel="noreferrer" className="block">
            <img src={cached.img} alt="Hyunjin" className="w-full h-auto block" loading="lazy" />
          </a>
        </div>
      )
    }
    return <div className="card"><p className="text-sm text-ink/60">Не удалось. {error}</p></div>
  }

  return (
    <div className="card overflow-hidden p-0">
      <a href={pin.link} target="_blank" rel="noreferrer" className="block" title="Открыть в Pinterest">
        <img src={pin.img} alt="Hyunjin" className="w-full h-auto block" loading="lazy" />
      </a>
    </div>
  )
}