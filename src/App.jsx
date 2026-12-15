import { useEffect, useState } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Ielts from './pages/Ielts'
import Korean from './pages/Korean'
import Habits from './pages/Habits'
import Career from './pages/Career'
import Admission from './pages/Admission'
import KoreanPopUp from './components/KoreanPopUp'
import { loadState, saveState } from './lib/storage'

export default function App() {
  const [state, setState] = useState(() => loadState())
  const [page, setPage] = useState('dashboard')

  useEffect(() => {
    saveState(state)
  }, [state])

  return (
    <div className="min-h-screen flex">
      <Sidebar page={page} setPage={setPage} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        {page === 'dashboard' && <Dashboard state={state} setState={setState} />}
        {page === 'ielts' && <Ielts state={state} setState={setState} />}
        {page === 'korean' && <Korean state={state} setState={setState} />}
        {page === 'habits' && <Habits state={state} setState={setState} />}
        {page === 'career' && <Career state={state} setState={setState} />}
        {page === 'admission' && <Admission state={state} setState={setState} />}
      </main>
      <KoreanPopUp words={state.koreanWords} />
    </div>
  )
}