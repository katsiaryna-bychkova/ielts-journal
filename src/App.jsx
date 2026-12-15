import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Ielts from './pages/Ielts'
import Korean from './pages/Korean'
import Habits from './pages/Habits'
import Career from './pages/Career'
import Admission from './pages/Admission'
import KoreanPopUp from './components/KoreanPopUp'
import LoginScreen from './components/LoginScreen'
import { loadState, saveState, getCurrentUser, todayKey } from './lib/storage'
import { supabase } from './lib/supabase'

export default function App() {
  const [state, setState] = useState(null)
  const [user, setUser] = useState(undefined) // undefined = loading
  const [page, setPage] = useState('dashboard')
  const [loading, setLoading] = useState(true)

  // Проверка сессии и подписка на изменения auth
  useEffect(() => {
    let mounted = true

    async function init() {
      const u = await getCurrentUser()
      if (!mounted) return
      setUser(u ?? null)
      setLoading(false)
    }

    init()

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) {
        const s = await loadState()
        if (s) setState(s)
      } else {
        setState(null)
      }
    })

    return () => {
      mounted = false
      sub.subscription.unsubscribe()
    }
  }, [])

  // Загрузка состояния при входе
  useEffect(() => {
    if (user) {
      loadState().then((s) => {
        if (s) setState(s)
      })
    }
  }, [user])

  // Сохранение состояния при изменении (с задержкой, чтобы не спамить)
  useEffect(() => {
    if (!state || !user) return
    const timer = setTimeout(() => {
      saveState(state)
    }, 500)
    return () => clearTimeout(timer)
  }, [state, user])

  if (loading || user === undefined) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-ink/60">Loading…</p>
      </div>
    )
  }

  if (!user) {
    return <LoginScreen />
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar page={page} setPage={setPage} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {page === 'dashboard' && state && <Dashboard state={state} setState={setState} />}
        {page === 'ielts' && state && <Ielts state={state} setState={setState} />}
        {page === 'korean' && state && <Korean state={state} setState={setState} />}
        {page === 'habits' && state && <Habits state={state} setState={setState} />}
        {page === 'career' && <Career />}
        {page === 'admission' && <Admission />}
      </main>
      {state && <KoreanPopUp words={state.koreanWords} />}
    </div>
  )
}