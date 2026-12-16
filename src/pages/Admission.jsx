import LogPage from '../components/LogPage'

export default function Admission({ state, setState }) {
  return (
    <LogPage
      title="Admission"
      subtitle="Korea University · GKS · motivation letter, papers, courses."
      logKey="admissionLog"
      state={state}
      setState={setState}
    />
  )
}