import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import TopNav from '../../components/TopNav'
import { useAuth } from '../../context/AuthContext'
import { apiErrorMessage } from '../../api/client'

export default function SignUp() {
  const navigate = useNavigate()
  const { registerFirstAdmin, loading } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('Passwords do not match.')
      return
    }

    try {
      await registerFirstAdmin(form.name, form.email, form.password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create the account.'))
    }
  }

  return (
    <div className="min-h-screen bg-[#faf7f6] dark:bg-himilo-950">
      <TopNav />
      <div className="flex items-center justify-center px-5 py-10 md:py-16">
        <div className="w-full max-w-sm bg-white dark:bg-himilo-900 rounded-card shadow-card p-6 md:p-8">
          <h1 className="font-display text-xl text-center mb-1">Admin sign up</h1>
          <p className="normal-case text-sm text-himilo-950/50 text-center mb-6">
            Only the first Admin account is created here. Every other user is added from the Admin dashboard.
          </p>

          {error && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Full name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Full name"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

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
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 8 characters"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Confirm password</label>
              <input
                type="password"
                required
                value={form.confirm}
                onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors mt-2 disabled:opacity-60"
            >
              {loading ? 'Creating…' : 'Create Admin account'}
            </button>
          </form>

          <p className="normal-case text-xs text-himilo-950/40 text-center mt-6">
            Already have an account?{' '}
            <Link to="/signin" className="text-sky-600 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
