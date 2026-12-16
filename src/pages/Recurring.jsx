import { useMemo, useState } from 'react'
import { colorForId } from '../lib/storage'
import TimeField from '../components/TimeField'

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function loadOpen(key, fallback = true) {
  try {
    const v = localStorage.getItem(key)
    return v === null ? fallback : v === '1'
  } catch { return fallback }
}
function saveOpen(key, val) {
  try { localStorage.setItem(key, val ? '1' : '0') } catch {}
}

function DatePicker({ value, onChange, title }) {
  return (
    <input
      type="date"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.preventDefault()}
      className="px-3 py-2 rounded-full border border-black/10 bg-white text-sm"
      title={title}
    />
  )
}

export default function Recurring({ state, setState }) {
  const [title, setTitle] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [days, setDays] = useState([])
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [addOpen, setAddOpen] = useState(() => loadOpen('rec_add_open'))
  const [allOpen, setAllOpen] = useState(() => loadOpen('rec_all_open'))
  const [editingId, setEditingId] = useState(null)

  const recurring = state.recurring ?? []
  const tasks = state.tasks ?? []

  const toggleDay = (n) => {
    setDays((prev) => (prev.includes(n) ? prev.filter((d) => d !== n) : [...prev, n]))
  }

  const resetForm = () => {
    setTitle(''); setStartTime(''); setEndTime(''); setDays([]); setFrom(''); setTo('')
    setEditingId(null)
  }

  const add = () => {
    const t = title.trim()
    if (!t || days.length === 0) return

    const data = {
      title: t,
      time: startTime || null,
      endTime: endTime || null,
      days,
      from: from || null,
      to: to || null,
    }

    if (editingId) {
      setState((prev) => ({
        ...prev,
        recurring: (prev.recurring ?? []).map((r) =>
          r.id === editingId ? { ...r, ...data } : r
        ),
      }))
      resetForm()
      return
    }

    setState((prev) => ({
      ...prev,
      recurring: [
        ...(prev.recurring ?? []),
        { id: crypto.randomUUID(), ...data },
      ],
    }))
    resetForm()
  }

  const startEdit = (r) => {
    setEditingId(r.id)
    setTitle(r.title || '')
    setStartTime(r.time || '')
    setEndTime(r.endTime || '')
    setDays(r.days || [])
    setFrom(r.from || '')
    setTo(r.to || '')
    setAddOpen(true)
    saveOpen('rec_add_open', true)
  }

  const remove = (id) => {
    setState((prev) => ({ ...prev, recurring: (prev.recurring ?? []).filter((r) => r.id !== id) }))
  }

  const [offset, setOffset] = useState(0)
  const cursor = useMemo(() => {
    const d = new Date()
    d.setMonth(d.getMonth() + offset)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [offset])
  const y = cursor.getFullYear(), m = cursor.getMonth()
  const daysInMonth = new Date(y, m + 1, 0).getDate()
  const firstWeekday = new Date(y, m, 1).getDay()

  const toggleAdd = () => setAddOpen((v) => { const n = !v; saveOpen('rec_add_open', n); return n })
  const toggleAll = () => setAllOpen((v) => { const n = !v; saveOpen('rec_all_open', n); return n })

  const dateKeyLocal = (d) => {
    const yy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yy}-${mm}-${dd}`
  }
  const todayKeyLocal = dateKeyLocal(new Date())

  const sameMonth = (a, b) => {
    if (!a || !b) return false
    return a.slice(0, 7) === b.slice(0, 7)
  }

  return (
    <div className="p-4 md:p-8 space-y-4 md:space-y-6">
      <h1 className="font-display text-3xl md:text-4xl">Recurring schedule</h1>

      <div className="card">
        <button onClick={toggleAdd} className="w-full flex items-center justify-between">
          <h3 className="font-display text-xl">
            {editingId ? 'Edit recurring' : 'Add recurring'}
          </h3>
          <span className="text-ink/50 text-lg">{addOpen ? '−' : '+'}</span>
        </button>

        {addOpen && (
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Korean course"
                className="flex-1 min-w-[200px] px-4 py-2 rounded-full border border-black/10 bg-white text-sm"
              />
              <TimeField value={startTime} onChange={setStartTime} />
              <span className="text-ink/40">→</span>
              <TimeField value={endTime} onChange={setEndTime} />

              {editingId && (
                <button className="btn-ghost text-xs" onClick={resetForm}>Cancel</button>
              )}
              <button className="btn text-xs" onClick={add}>
                {editingId ? 'Save recurring' : 'Add recurring'}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {DAY_NAMES.map((d, i) => (
                <button
                  key={d}
                  onClick={() => toggleDay(i)}
                  className={`px-3 py-1 rounded-full text-xs ${
                    days.includes(i) ? 'bg-moss text-white' : 'bg-sage/40'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <details>
              <summary className="text-xs text-ink/50 cursor-pointer">add period (from → to)</summary>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                <DatePicker value={from} onChange={setFrom} title="from date" />
                <DatePicker value={to} onChange={setTo} title="to date" />
              </div>
            </details>
          </div>
        )}
      </div>

      <div className="card">
        <button onClick={toggleAll} className="w-full flex items-center justify-between">
          <h3 className="font-display text-xl">All recurring</h3>
          <span className="text-ink/50 text-lg">{allOpen ? '−' : '+'}</span>
        </button>

        {allOpen && (
          <div className="mt-3">
            {recurring.length === 0 ? (
              <p className="text-sm text-ink/50">No recurring yet.</p>
            ) : (
              <ul className="space-y-2">
                {recurring.map((r) => (
                  <li key={r.id} className="flex items-center gap-2 text-sm">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ background: colorForId(r.id) }}
                    />
                    <span className="flex-1">{r.title}</span>
                    {r.time && (
                      <span className="text-xs text-ink/60">
                        {r.time}{r.endTime ? `–${r.endTime}` : ''}
                      </span>
                    )}
                    <span className="text-xs text-ink/40">
                      {r.days.map((d) => DAY_NAMES[d]).join(' ')}
                    </span>
                    {(r.from || r.to) && (
                      <span className="text-[10px] text-ink/40">
                        {r.from || '…'} → {r.to || '…'}
                      </span>
                    )}
                    <button
                      onClick={() => startEdit(r)}
                      className="text-ink/40 hover:text-ink text-sm shrink-0"
                      title="edit"
                    >
                      ✎
                    </button>
                    <button onClick={() => remove(r.id)} className="text-ink/40 hover:text-red-500 text-lg leading-none">×</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => o - 1)}>← prev</button>
          <h2 className="font-display text-xl">
            {cursor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <button className="btn-ghost text-xs" onClick={() => setOffset((o) => o + 1)}>next →</button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-xs text-ink/60 mb-1">
          {DAY_NAMES.map((d) => (
            <div key={d} className="text-center">{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: firstWeekday }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}

          {Array.from({ length: daysInMonth }, (_, i) => {
            const d = new Date(y, m, i + 1)
            const key = dateKeyLocal(d)
            const wd = d.getDay()
            const isToday = key === todayKeyLocal

            const recs = recurring
              .filter((r) => r.days.includes(wd))
              .filter((r) => (!r.from || key >= r.from) && (!r.to || key <= r.to))
              .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))

            // Задачи, которые нужно показать в этот день:
            // - разовые на этот день (date === key)
            // - задачи с периодом: показываем в первый день (date) и в последний (deadline),
            //   если deadlineTime задан ИЛИ даты в разных месяцах.
            //   В остальные дни — только полоса дедлайна.
            const dayTasks = tasks
              .filter((t) => {
                if (t.done) return false
                if (t.date === key && t.deadline) {
                  // период: показываем в первый день
                  return true
                }
                if (t.deadline === key && t.date) {
                  // период: показываем в последний день, если есть deadlineTime или другой месяц
                  return !!t.deadlineTime || !sameMonth(t.date, t.deadline)
                }
                if (t.date === key && !t.deadline) return true
                if (t.deadline === key && !t.date) return true
                return false
              })
              .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))

            const deadlineSpans = tasks.filter((t) => {
              if (!t.deadline) return false
              if (t.date) return key >= t.date && key <= t.deadline
              return key === t.deadline
            })

            return (
              <div
                key={key}
                className={`min-h-[80px] rounded-lg p-1.5 relative border ${
                  isToday ? 'border-moss border-2' : 'border-black/5'
                }`}
              >
                <div className={`text-xs ${isToday ? 'text-moss font-semibold' : 'text-ink/50'}`}>
                  {i + 1}
                </div>

                {recs.map((r) => {
                  const c = colorForId(r.id)
                  return (
                    <div
                      key={r.id}
                      className="mt-0.5 px-1.5 py-0.5 rounded text-xs leading-tight truncate text-ink"
                      style={{ background: `${c}33`, borderLeft: `3px solid ${c}` }}
                      title={`${r.title}${r.time ? ' — ' + r.time + (r.endTime ? '–' + r.endTime : '') : ''}`}
                    >
                      {r.time && (
                        <span className="font-medium">
                          {r.time}{r.endTime ? `–${r.endTime}` : ''}{' '}
                        </span>
                      )}
                      {r.title}
                    </div>
                  )
                })}

                {dayTasks.map((t) => {
                  const c = colorForId(t.id)
                  const showTime = t.date === key ? t.time : (t.deadline === key ? (t.deadlineTime || null) : t.time)
                  const showEnd = t.date === key ? t.endTime : null
                  return (
                    <div
                      key={t.id}
                      className="mt-0.5 px-1.5 py-0.5 rounded text-xs leading-tight truncate text-ink"
                      style={{ background: `${c}33`, borderLeft: `3px solid ${c}` }}
                      title={t.title}
                    >
                      {showTime && (
                        <span className="font-medium">
                          {showTime}{showEnd ? `–${showEnd}` : ''}{' '}
                        </span>
                      )}
                      {t.title}
                    </div>
                  )
                })}

                {deadlineSpans.length > 0 && (
                  <div className="absolute bottom-1 left-1 right-1 flex gap-0.5">
                    {deadlineSpans.map((t) => (
                      <div
                        key={t.id}
                        className="h-1.5 flex-1 rounded"
                        style={{ background: colorForId(t.id) }}
                        title={`deadline: ${t.title} → ${t.deadline}`}
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}