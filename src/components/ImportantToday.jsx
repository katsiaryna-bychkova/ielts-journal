import { Link } from 'react-router-dom'
import { todayKey } from '../lib/storage'

function startOfWeek(d) {
  const x = new Date(d)
  const day = x.getDay()
  const diff = day === 0 ? 6 : day - 1
  x.setDate(x.getDate() - diff)
  x.setHours(0, 0, 0, 0)
  return x
}

function nowMinutes() {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}

function toMinutes(t) {
  if (!t) return null
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export default function ImportantToday({ tasks = [], recurring = [], onToggle }) {
  const today = todayKey()
  const now = new Date()
  const weekStart = startOfWeek(now)
  const weekEnd = new Date(weekStart)
  weekEnd.setDate(weekEnd.getDate() + 6)
  const nextMon = new Date(weekEnd)
  nextMon.setDate(nextMon.getDate() + 1)

  const isWeekend = now.getDay() === 0 || now.getDay() === 6
  const deadlineLimit = isWeekend ? nextMon : weekEnd

  const open = tasks.filter((t) => !t.done)

  const todayTasks = open
    .filter((t) => t.date === today)
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))

  const deadlines = open
    .filter((t) => {
      if (!t.deadline) return false
      if (t.date) return today >= t.date && today <= t.deadline
      return t.deadline >= today && new Date(t.deadline) <= deadlineLimit
    })
    .sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''))

  // Задачи из расписания на сегодня:
  // - показываем до начала (как напоминание)
  // - после окончания (или после старта, если конца нет) — скрываем
  const nowMin = nowMinutes()
  const recurringToday = recurring
    .filter((r) => (r.days ?? []).includes(now.getDay()))
    .filter((r) => (!r.from || today >= r.from) && (!r.to || today <= r.to))
    .filter((r) => {
      const start = toMinutes(r.time)
      const end = toMinutes(r.endTime)
      if (start == null) return true // без времени — показываем весь день
      if (end != null) return nowMin <= end // до конца
      return nowMin <= start // до старта (если конца нет)
    })
    .sort((a, b) => (a.time || '99:99').localeCompare(b.time || '99:99'))

  const hasCritical = todayTasks.length > 0 || deadlines.length > 0 || recurringToday.length > 0

  const fallback = [...open]
    .filter((t) => {
      if (t.date && t.deadline) return today > t.deadline
      if (t.deadline) return today > t.deadline
      return true
    })
    .sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 3)

  return (
    <div className="card">
      <div className="flex items-baseline justify-between mb-2">
        <h3 className="font-display text-xl">Important for today</h3>
        <Link to="/tasks" className="text-xs text-moss underline">All tasks →</Link>
      </div>

      {hasCritical ? (
        <ul className="space-y-2">
          {todayTasks.map((t) => (
            <li key={t.id} className="flex items-center gap-2 text-sm">
              <button
                onClick={() => onToggle?.(t.id)}
                className="w-5 h-5 rounded-full border border-red-400 shrink-0 hover:bg-red-50 transition"
                title="mark done"
              />
              <div className="flex-1 min-w-0">
                <div className="truncate">{t.title}</div>
                {(t.time || t.details) && (
                  <div className="text-[11px] text-ink/60">
                    {t.time && <span>{t.time}</span>}
                    {t.details && <span className="ml-1">· {t.details}</span>}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                <span className="text-ink/40 w-12 text-right">today</span>
                <span className="text-ink/50 font-semibold w-12 text-right">+1 🪙</span>
              </div>
            </li>
          ))}

          {recurringToday.map((r) => (
            <li key={r.id} className="flex items-center gap-2 text-sm">
              {/* Кружок с точкой внутри — маркер расписания, не кликабельный */}
              <span className="relative w-5 h-5 rounded-full border border-ink/20 shrink-0 inline-flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-ink/40" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="truncate">{r.title}</div>
                {(r.time || r.endTime) && (
                  <div className="text-[11px] text-ink/60">
                    {r.time}{r.endTime ? `–${r.endTime}` : ''}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                <span className="text-ink/40 w-12 text-right">schedule</span>
                <span className="w-12" />
              </div>
            </li>
          ))}

          {deadlines.map((t) => (
            <li key={t.id} className="flex items-center gap-2 text-sm">
              <button
                onClick={() => onToggle?.(t.id)}
                className="w-5 h-5 rounded-full border border-ink/20 shrink-0 hover:bg-sage/40 transition"
                title="mark done"
              />
              <div className="flex-1 min-w-0">
                <div className="truncate">{t.title}</div>
                <div className="text-[11px] text-ink/60">
                  deadline {t.deadline}{t.deadlineTime ? ` ${t.deadlineTime}` : ''}
                  {t.date && t.date !== t.deadline && <> · period {t.date} → {t.deadline}</>}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0 text-xs">
                <span className="text-ink/40 w-12 text-right">deadline</span>
                <span className="text-ink/50 font-semibold w-12 text-right">+1 🪙</span>
              </div>
            </li>
          ))}
        </ul>
      ) : fallback.length > 0 ? (
        <>
          <p className="text-xs text-ink/50 mb-2">Not critical — just suggestions</p>
          <ul className="space-y-2">
            {fallback.map((t) => (
              <li key={t.id} className="flex items-center gap-2 text-sm">
                <button
                  onClick={() => onToggle?.(t.id)}
                  className="w-5 h-5 rounded-full border border-ink/20 shrink-0 hover:bg-sage/40 transition"
                  title="mark done"
                />
                <span className="flex-1 truncate">{t.title}</span>
                {t.stars > 0 && <span className="text-xs text-gold shrink-0">{'★'.repeat(t.stars)}</span>}
                <span className="text-ink/40 text-xs w-12 text-right shrink-0">suggested</span>
                <span className="text-ink/50 font-semibold text-xs w-12 text-right shrink-0">+1 🪙</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-ink/50">
          No tasks. <Link to="/tasks" className="underline text-moss">Add a task →</Link>
        </p>
      )}
    </div>
  )
}