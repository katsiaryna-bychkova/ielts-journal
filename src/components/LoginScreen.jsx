import { useState } from 'react'
import { signInWithEmail } from '../lib/storage'

export default function LoginScreen() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    const { error } = await signInWithEmail(email)
    if (error) {
      setError(error.message)
    } else {
      setSent(true)
    }
  }

  if (sent) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="card max-w-md w-full text-center">
          <h1 className="font-display text-3xl mb-3">Check your email</h1>
          <p className="text-ink/70">
            We sent a magic link to <b>{email}</b>.<br />
            Click it to enter.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card max-w-md w-full">
        <h1 className="font-display text-3xl mb-2">Welcome, Rina</h1>
        <p className="text-ink/70 mb-4 text-sm">
          Enter your email — we'll send a magic link to sign in.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            className="w-full px-4 py-2 rounded-full border border-black/10 bg-white"
          />
          <button type="submit" className="btn w-full">Send magic link</button>
          {error && <p className="text-red-600 text-sm">{error}</p>}
        </form>
      </div>
    </div>
  )
}