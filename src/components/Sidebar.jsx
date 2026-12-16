import { useNavigate, useLocation } from 'react-router-dom'
import { Home, Languages, BookOpen, Heart, Briefcase, GraduationCap, CheckSquare, CalendarClock } from 'lucide-react'

const items = [
  { id: 'dashboard', label: 'Home', icon: Home, path: '/' },
  { id: 'ielts', label: 'IELTS', icon: Languages, path: '/ielts' },
  { id: 'korean', label: 'Korean', icon: BookOpen, path: '/korean' },
  { id: 'habits', label: 'Habits', icon: Heart, path: '/habits' },
  { id: 'tasks', label: 'Tasks', icon: CheckSquare, path: '/tasks' },
  { id: 'recurring', label: 'Schedule', icon: CalendarClock, path: '/recurring' },
  { id: 'career', label: 'Career', icon: Briefcase, path: '/career' },
  { id: 'admission', label: 'Admission', icon: GraduationCap, path: '/admission' },
]

function WhiteHeart() {
  return (
    <svg viewBox="0 0 24 24" fill="white" className="w-7 h-7" aria-label="heart">
      <path d="M12 20.5s-6.8-4.1-8.7-8.2C1.6 8.6 3.3 5.5 6.5 5.5c1.9 0 3.2 1.1 3.9 2.3.7-1.2 2-2.3 3.9-2.3 3.2 0 4.9 3.1 3.2 6.8-1.9 4.1-8.7 8.2-8.7 8.2z" />
    </svg>
  )
}

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <>
      <aside className="hidden md:flex w-56 shrink-0 bg-ink border-r border-black/10 p-6 flex-col gap-2">
        <div className="mb-6"><WhiteHeart /></div>
        {items.map(({ id, label, icon: Icon, path }) => {
          const active = location.pathname === path
          return (
            <button
              key={id}
              onClick={() => navigate(path)}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition ${
                active ? 'bg-paper text-ink' : 'text-paper/90 hover:bg-white/10'
              }`}
            >
              <Icon size={18} /> {label}
            </button>
          )
        })}
      </aside>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-ink text-paper flex justify-around items-center px-2 py-2 z-50 border-t border-black/20">
        {items.map(({ id, label, icon: Icon, path }) => {
          const active = location.pathname === path
          return (
            <button
              key={id}
              onClick={() => navigate(path)}
              className={`flex flex-col items-center gap-0.5 px-1 py-1 rounded-lg text-[9px] ${
                active ? 'bg-paper text-ink' : 'text-paper/80'
              }`}
            >
              <Icon size={16} />
              <span>{label}</span>
            </button>
          )
        })}
      </nav>
    </>
  )
}