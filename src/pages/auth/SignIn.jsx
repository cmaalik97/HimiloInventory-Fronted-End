import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import TopNav from '../../components/TopNav'
import { useAuth, roleToRoute } from '../../context/AuthContext'
import { apiErrorMessage } from '../../api/client'

export default function SignIn() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, loading } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    try {
      const user = await login(form.email, form.password)
      const dest = location.state?.from?.pathname || `/${roleToRoute[user.role] || 'signin'}`
      navigate(dest, { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err, 'Invalid email or password.'))
    }
  }

  return (
    <div className="min-h-screen bg-[#faf7f6] dark:bg-himilo-950">
      <TopNav />
      <div className="flex items-center justify-center px-5 py-10 md:py-16">
        <div className="w-full max-w-sm bg-white dark:bg-himilo-900 rounded-card shadow-card p-6 md:p-8">
          <h1 className="font-display text-xl text-center mb-1">Sign in</h1>
          <p className="normal-case text-sm text-himilo-950/50 text-center mb-6">
            Your role is detected automatically from your account.
          </p>

          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="name@himilo.com"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors mt-2 disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
