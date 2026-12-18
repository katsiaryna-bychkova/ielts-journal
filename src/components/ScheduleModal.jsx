import { useState } from 'react'
import { MOCK_LABELS, EXTRA_LABELS, MOCK_MINUTES, EXTRA_MINUTES, MAX_COUNT } from '../data/schedule'

const DAYS = [
  { n: 1, label: 'Mon' },
  { n: 2, label: 'Tue' },
  { n: 3, label: 'Wed' },
  { n: 4, label: 'Thu' },
  { n: 5, label: 'Fri' },
  { n: 6, label: 'Sat' },
  { n: 0, label: 'Sun' },
]

const ALL_ITEMS = [
  ...Object.entries(MOCK_LABELS).map(([k, title]) => ({
    id: `mock-${k}`,
    title,
    defaultMinutes: MOCK_MINUTES[k],
    maxCount: MAX_COUNT[`mock-${k}`] ?? 1,
  })),
  ...Object.entries(EXTRA_LABELS).map(([k, title]) => ({
    id: `extra-${k}`,
    title: `Extra: ${title}`,
    defaultMinutes: EXTRA_MINUTES[k],
    maxCount: MAX_COUNT[`extra-${k}`] ?? 1,
  })),
]

const genUid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

// Гарантируем uid у каждого элемента расписания
function withUids(schedule) {
  const out = {}
  for (const d of DAYS) {
    const list = schedule?.[d.n] ?? []
    out[d.n] = list.map((x) => ({
      ...x,
      uid: x.uid ?? genUid(),
    }))
  }
  return out
}

export default function ScheduleModal({ schedule, onChange, onClose }) {
  const [dragItem, setDragItem] = useState(null)
  const [dragFromDay, setDragFromDay] = useState(null) // null = из пула
  const [current, setCurrent] = useState(() => withUids(schedule ?? {}))

  const usedCount = (id) => {
    let count = 0
    for (const day of DAYS) {
      for (const item of current[day.n] ?? []) {
        if (item.id === id) count++
      }
    }
    return count
  }

  const dropInto = (day) => {
    if (!dragItem) return
    setCurrent((prev) => {
      const next = {}
      for (const d of DAYS) next[d.n] = [...(prev[d.n] ?? [])]

      // 1. Удаляем перетаскиваемый элемент из старого дня (если он оттуда)
      if (dragFromDay !== null && dragItem.uid) {
        next[dragFromDay] = next[dragFromDay].filter((x) => x.uid !== dragItem.uid)
      }

      // 2. Считаем, сколько копий этого id уже стоит (после удаления)
      let total = 0
      for (const d of DAYS) {
        for (const it of next[d.n]) if (it.id === dragItem.id) total++
      }
      const max = ALL_ITEMS.find((x) => x.id === dragItem.id)?.maxCount ?? 1
      if (total >= max) return prev

      // 3. Кладём в целевой день с гарантированным uid
      const item = dragFromDay !== null && dragItem.uid
        ? dragItem
        : { ...dragItem, uid: genUid() }
      next[day] = [...next[day], item]
      return next
    })
    setDragItem(null)
    setDragFromDay(null)
  }

  const removeFromDay = (day, uid) => {
    setCurrent((prev) => ({
      ...prev,
      [day]: (prev[day] ?? []).filter((x) => x.uid !== uid),
    }))
  }

  const save = () => {
    onChange(current)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
      <div className="bg-paper rounded-t-3xl md:rounded-3xl w-full max-w-3xl max-h-[90vh] overflow-y-auto p-4 md:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-2xl">Schedule</h2>
          <button onClick={onClose} className="text-ink/50 hover:text-ink text-2xl leading-none">×</button>
        </div>

        <p className="text-xs text-ink/50 mb-3">
          Drag items between days. Grey items are already used the maximum number of times.
        </p>

        <div className="mb-4">
          <h3 className="text-xs text-ink/50 mb-1">Available items</h3>
          <div className="flex flex-wrap gap-2">
            {ALL_ITEMS.map((item) => {
              const used = usedCount(item.id)
              const exhausted = used >= item.maxCount
              return (
                <div
                  key={item.id}
                  draggable={!exhausted}
                  onDragStart={() => {
                    if (exhausted) return
                    setDragItem(item)
                    setDragFromDay(null)
                  }}
                  className={`px-2 py-1 rounded-full text-xs select-none ${
                    exhausted
                      ? 'bg-sage/30 text-ink/30 cursor-not-allowed'
                      : 'bg-sage/60 cursor-grab active:cursor-grabbing'
                  }`}
                >
                  {item.title}
                  {item.maxCount > 1 && (
                    <span className="ml-1 text-ink/40">{used}/{item.maxCount}</span>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {DAYS.map((d) => (
            <div
              key={d.n}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dropInto(d.n)}
              className="border border-black/10 rounded-xl p-3 min-h-[80px]"
            >
              <h4 className="text-sm font-medium mb-2">{d.label}</h4>
              <ul className="space-y-1">
                {(current[d.n] ?? []).map((item) => (
                  <li
                    key={item.uid}
                    draggable
                    onDragStart={() => {
                      setDragItem(item)
                      setDragFromDay(d.n)
                    }}
                    className="flex items-center gap-2 text-xs bg-white/60 rounded-lg px-2 py-1 cursor-grab active:cursor-grabbing"
                  >
                    <span className="flex-1 truncate">{item.title}</span>
                    <button
                      onClick={() => removeFromDay(d.n, item.uid)}
                      className="text-ink/40 hover:text-red-500"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button className="btn-ghost text-xs" onClick={onClose}>Cancel</button>
          <button className="btn text-xs" onClick={save}>Save</button>
        </div>
      </div>
    </div>
  )
}