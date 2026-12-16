import LogPage from '../components/LogPage'

export default function Career({ state, setState }) {
  return (
    <LogPage
      title="Career"
      subtitle="Gentle, no pressure. IELTS is the priority."
      logKey="careerLog"
      state={state}
      setState={setState}
    />
  )
}