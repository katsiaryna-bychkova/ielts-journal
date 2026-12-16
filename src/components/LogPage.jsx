import { useMemo, useState } from 'react'
import { todayKey } from '../lib/storage'

export default function LogPage({ title, subtitle, logKey, state, setState }) {
  const [openDay, setOpenDay] = useState(null)
  const [offset, setOffset] = useState(0)
  const [newTitle, setNewTitle] = useState('')
  const [newMinutes, setNewMinutes] = useState('')

  const cursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + offset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [offset])

  const y = cursor.getFullYear()
  const m = cursor.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()

  const log = state[logKey] ?? {}

  const monthMinutes = useMemo(() => {
    let total = 0
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
      const entries = log[key]?.entries ?? []
      total += entries.reduce((s, e) => s + (e.minutes ?? 0), 0)
    }
    return total
  }, [log, y, m, daysInMonth])

  const weekMinutes = useMemo(() => {
    let total = 0
    const today = new Date()
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const key = d.toISOString().slice(0, 10)
      const entries = log[key]?.entries ?? []
      total += entries.reduce((s, e) => s + (e.minutes ?? 0), 0)
    }
    return total
  }, [log])

  const totalMinutes = useMemo(() => {
    let total = 0
    for (const day of Object.values(log)) {
      for (const e of day?.entries ?? []) total += e.minutes ?? 0
    }
    return total
  }, [log])

  const saveLog = (dateKey, entries) => {
    setState((prev) => ({
      ...prev,
      [logKey]: {
        ...(prev[logKey] ?? {}),
        [dateKey]: { entries },
      },
    }))
  }

  const getEntries = (dateKey) => log[dateKey]?.entries ?? []

  const addEntry = (dateKey, entry) => {
    const entries = [...getEntries(dateKey), { id: crypto.randomUUID(), ...entry }]
    saveLog(dateKey, entries)
  }

  const updateEntry = (dateKey, id, patch) => {
    const entries = getEntries(dateKey).map((e) => (e.id === id ? { ...e, ...patch } : e))
    saveLog(dateKey, entries)
  }

  const removeEntry = (dateKey, id) => {
    const entries = getEntries(dateKey).filter((e) => e.id !== id)
    saveLog(dateKey, entries)
  }

  const monthLabel = cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const today = todayKey()

  const addToday = () => {
    const t = newTitle.trim()
    const mins = parseInt(newMinutes, 10) || 0
    if (!t && !mins) return
    addEntry(today, { title: t, minutes: mins, details: '' })
    setNewTitle('')
    setNewMinutes('')
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">{title}</h1>
      {subtitle && <p className="text-ink/70 text-sm md:text-base">{subtitle}</p>}

      {/* Сегодня — быстрое добавление */}
      <div className="card">
        <h3 className="font-display text-xl mb-2">Today</h3>
        <p className="text-xs text-ink/50 mb-2">Add a quick entry for today.</p>
        <div className="flex flex-col md:flex-row gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addToday()}
            placeholder="what did you do? (e.g. found uni info)"
            className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
          />
          <input
            type="number"
            min="0"
            value={newMinutes}
            onChange={(e) => setNewMinutes(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addToday()}
            placeholder="min"
            className="w-24 px-3 py-2 rounded-full border border-black/10 bg-white text-sm text-right tabular-nums"
          />
          <button className="btn text-xs" onClick={addToday}>Add</button>
        </div>

        {getEntries(today).length > 0 && (
          <ul className="mt-3 space-y-2">
            {getEntries(today).map((e) => (
              <li key={e.id} className="border border-black/5 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <input
                    value={e.title}
                    onChange={(ev) => updateEntry(today, e.id, { title: ev.target.value })}
                    className="flex-1 px-3 py-1.5 rounded-full border border-black/10 text-sm bg-white"
                  />
                  <input
                    type="number"
                    min="0"
                    value={e.minutes}
                    onChange={(ev) => updateEntry(today, e.id, { minutes: parseInt(ev.target.value, 10) || 0 })}
                    className="w-20 px-3 py-1.5 rounded-full border border-black/10 text-sm text-right tabular-nums bg-white"
                  />
                  <button onClick={() => removeEntry(today, e.id)} className="text-ink/40 hover:text-red-500 text-lg leading-none">×</button>
                </div>
                <details className="mt-2">
                  <summary className="text-xs text-ink/50 cursor-pointer">details</summary>
                  <textarea
                    value={e.details ?? ''}
                    onChange={(ev) => updateEntry(today, e.id, { details: ev.target.value })}
                    placeholder="links, notes, what exactly…"
                    rows={3}
                    className="w-full mt-1 px-3 py-2 rounded-xl border border-black/10 text-sm bg-white"
                  />
                </details>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Сводка */}
      <div className="card py-4">
        <h3 className="font-display text-lg mb-2">Summary</h3>
        <div className="grid grid-cols-3 gap-3 text-sm">
          <div>
            <span className="text-ink/50 text-xs block">This week</span>
            <b>{weekMinutes} min</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">This month</span>
            <b>{monthMinutes} min</b>
          </div>
          <div>
            <span className="text-ink/50 text-xs block">Total</span>
            <b>{totalMinutes} min</b>
          </div>
        </div>
      </div>

      {/* Календарь */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => o - 1)}>← prev</button>
          <h2 className="font-display text-xl">{monthLabel}</h2>
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => Math.min(0, o + 1))}>next →</button>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {Array.from({ length: daysInMonth }, (_, i) => {
            const d = new Date(y, m, i + 1)
            const key = d.toISOString().slice(0, 10)
            const entries = log[key]?.entries ?? []
            const mins = entries.reduce((s, e) => s + (e.minutes ?? 0), 0)
            const intensity = Math.min(1, mins / 120)
            return (
              <button
                key={key}
                onClick={() => setOpenDay(key)}
                title={`${i + 1} ${monthLabel}: ${entries.length} entries, ${mins} min`}
                className="h-16 rounded-lg text-[10px] leading-tight text-ink/80 flex flex-col items-center justify-center hover:ring-2 hover:ring-moss/40 transition"
                style={{ background: `rgba(63,90,52,${intensity * 0.6 + 0.06})` }}
              >
                <span>{i + 1}</span>
                {mins > 0 && <span className="tabular-nums">{mins}m</span>}
              </button>
            )
          })}
        </div>
      </div>

      {/* Модалка дня */}
      {openDay && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end md:items-center justify-center p-0 md:p-6">
          <div className="bg-paper rounded-t-3xl md:rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-4 md:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-2xl">{openDay}</h2>
              <button onClick={() => setOpenDay(null)} className="text-ink/50 hover:text-ink text-2xl leading-none">×</button>
            </div>

            <ul className="space-y-3">
              {getEntries(openDay).map((e) => (
                <li key={e.id} className="border border-black/5 rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <input
                      value={e.title}
                      onChange={(ev) => updateEntry(openDay, e.id, { title: ev.target.value })}
                      className="flex-1 px-3 py-1.5 rounded-full border border-black/10 text-sm bg-white"
                    />
                    <input
                      type="number"
                      min="0"
                      value={e.minutes}
                      onChange={(ev) => updateEntry(openDay, e.id, { minutes: parseInt(ev.target.value, 10) || 0 })}
                      className="w-20 px-3 py-1.5 rounded-full border border-black/10 text-sm text-right tabular-nums bg-white"
                    />
                    <button onClick={() => removeEntry(openDay, e.id)} className="text-ink/40 hover:text-red-500 text-lg leading-none">×</button>
                  </div>
                  <details className="mt-2">
                    <summary className="text-xs text-ink/50 cursor-pointer">details</summary>
                    <textarea
                      value={e.details ?? ''}
                      onChange={(ev) => updateEntry(openDay, e.id, { details: ev.target.value })}
                      placeholder="links, notes, what exactly…"
                      rows={3}
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-black/10 text-sm bg-white"
                    />
                  </details>
                </li>
              ))}
            </ul>

            <div className="flex flex-col md:flex-row gap-2 mt-4">
              <input
                id="new-entry-title"
                placeholder="new entry title"
                className="flex-1 px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
              />
              <input
                id="new-entry-min"
                type="number"
                min="0"
                placeholder="min"
                className="w-24 px-3 py-2 rounded-full border border-black/10 bg-white text-sm text-right tabular-nums"
              />
              <button
                className="btn text-xs"
                onClick={() => {
                  const t = document.getElementById('new-entry-title')?.value?.trim() || ''
                  const mins = parseInt(document.getElementById('new-entry-min')?.value || '0', 10)
                  if (t || mins) {
                    addEntry(openDay, { title: t, minutes: mins, details: '' })
                    document.getElementById('new-entry-title').value = ''
                    document.getElementById('new-entry-min').value = ''
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}