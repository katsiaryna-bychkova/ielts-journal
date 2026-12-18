import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Ielts from './pages/Ielts'
import Korean from './pages/Korean'
import Habits from './pages/Habits'
import Tasks from './pages/Tasks'
import Recurring from './pages/Recurring'
import Career from './pages/Career'
import Admission from './pages/Admission'
import Months from './pages/Months'
import Purchases from './pages/Purchases'
import KoreanPopUp from './components/KoreanPopUp'
import Reminders from './components/Reminders'
import LoginScreen from './components/LoginScreen'
import { loadState, saveState, getCurrentUser } from './lib/storage'
import { supabase } from './lib/supabase'

const IS_LOCAL = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')

export default function App() {
  const [state, setState] = useState(null)
  const [user, setUser] = useState(IS_LOCAL ? { id: 'local' } : undefined)
  const [loading, setLoading] = useState(!IS_LOCAL)

  useEffect(() => {
    if (IS_LOCAL) {
      loadState().then((s) => { if (s) setState(s); setLoading(false) })
      return
    }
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
      if (u) { const s = await loadState(); if (s) setState(s) }
      else setState(null)
    })
    return () => { mounted = false; sub.subscription.unsubscribe() }
  }, [])

  useEffect(() => {
    if (!IS_LOCAL && user) loadState().then((s) => s && setState(s))
  }, [user])

  useEffect(() => {
    if (!state || !user) return
    const t = setTimeout(() => saveState(state), 500)
    return () => clearTimeout(t)
  }, [state, user])

  if (loading || user === undefined) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-ink/60">Loading…</p></div>
  }
  if (!user) return <LoginScreen />

  return (
    <BrowserRouter>
      <div className="min-h-screen flex">
        <Sidebar />
        <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
          <Routes>
            <Route path="/" element={state && <Dashboard state={state} setState={setState} />} />
            <Route path="/ielts" element={state && <Ielts state={state} setState={setState} />} />
            <Route path="/korean" element={state && <Korean state={state} setState={setState} />} />
            <Route path="/habits" element={state && <Habits state={state} setState={setState} />} />
            <Route path="/tasks" element={state && <Tasks state={state} setState={setState} />} />
            <Route path="/recurring" element={state && <Recurring state={state} setState={setState} />} />
            <Route path="/career" element={state && <Career state={state} setState={setState} />} />
            <Route path="/admission" element={state && <Admission state={state} setState={setState} />} />
            <Route path="/months" element={state && <Months state={state} setState={setState} />} />
            <Route path="/purchases" element={state && <Purchases state={state} setState={setState} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        {state && <KoreanPopUp words={state.koreanWords} />}
        {state && <Reminders state={state} setState={setState} />}
      </div>
    </BrowserRouter>
  )
}