export default function HabitList({ tasks, doneIds, onToggle }) {
  return (
    <div className="card">
      <h3 className="font-display text-xl mb-3">Daily tasks</h3>
      <ul className="space-y-2">
        {tasks.map((t) => {
          const done = doneIds.includes(t.id)
          return (
            <li key={t.id} className="flex items-center gap-3">
              <button
                onClick={() => onToggle(t)}
                className={`w-6 h-6 rounded-full border grid place-items-center transition ${
                  done ? 'bg-moss border-moss text-white' : 'border-ink/20'
                }`}
              >
                {done ? '✓' : ''}
              </button>
              <span className={done ? 'line-through text-ink/40' : ''}>{t.title}</span>
              <span className="ml-auto text-xs font-semibold flex items-center gap-2">
                {t.coins ? <span className="text-ink/50">+{t.coins} 🪙</span> : null}
                <span className="text-gold">+{t.xp} XP</span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}