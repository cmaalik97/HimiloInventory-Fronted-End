import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import { MdDeleteOutline, MdPersonAdd, MdClose, MdKey } from 'react-icons/md'
import { adminApi } from '../../api/adminApi'
import { apiErrorMessage } from '../../api/client'

const ROLE_OPTIONS = [
  { value: 'STOCKER', label: 'Stocker' },
  { value: 'BRANCH_MANAGER', label: 'Branch Manager' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'RECEIVER_MANAGER', label: 'Receipt Manager' },
  { value: 'ADMIN', label: 'Admin' },
]

const emptyForm = { name: '', email: '', password: '', role: 'STOCKER', branchId: '' }

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [passwordUser, setPasswordUser] = useState(null) // the row currently being reset, or null
  const [newPassword, setNewPassword] = useState('')
  const [resettingPassword, setResettingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [userList, branchList] = await Promise.all([adminApi.listUsers(), adminApi.listBranches()])
      setUsers(userList)
      setBranches(branchList)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load users.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await adminApi.createUser({
        ...form,
        branchId: form.role === 'BRANCH_MANAGER' ? Number(form.branchId) : null,
      })
      setForm(emptyForm)
      setShowForm(false)
      await loadData()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create the user.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this user? This cannot be undone.')) return
    try {
      await adminApi.deleteUser(id)
      await loadData()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the user.'))
    }
  }

  function openPasswordReset(user) {
    setPasswordUser(user)
    setNewPassword('')
    setPasswordError('')
    setPasswordSuccess('')
  }

  async function handleResetPassword(e) {
    e.preventDefault()
    setResettingPassword(true)
    setPasswordError('')
    try {
      await adminApi.resetPassword(passwordUser.id, newPassword)
      setPasswordSuccess(`Password updated for ${passwordUser.name}.`)
      setNewPassword('')
    } catch (err) {
      setPasswordError(apiErrorMessage(err, 'Could not reset the password.'))
    } finally {
      setResettingPassword(false)
    }
  }

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'role',
      label: 'Role',
      render: (r) => ROLE_OPTIONS.find((o) => o.value === r.role)?.label || r.role,
    },
    { key: 'branch', label: 'Branch', render: (r) => r.branch?.name || '—' },
  ]

  return (
    <DashboardLayout role="admin" title="Users & Roles" subtitle="Create and manage every account">
      {error && (
        <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors"
        >
          {showForm ? <MdClose size={18} /> : <MdPersonAdd size={18} />}
          {showForm ? 'Cancel' : 'Add user'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-card shadow-card p-5 md:p-6 grid sm:grid-cols-2 gap-4 max-w-2xl">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <input
            required
            type="password"
            minLength={8}
            placeholder="Password (min 8 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            {ROLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {form.role === 'BRANCH_MANAGER' && (
            <select
              required
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky sm:col-span-2"
            >
              <option value="">Select branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          )}

          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create user'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading users…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={users}
          actions={(row) => (
            <div className="flex items-center gap-2 text-himilo-950/50">
              <button className="hover:text-sky-600" aria-label="Change password" onClick={() => openPasswordReset(row)}>
                <MdKey size={17} />
              </button>
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row.id)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}

      {passwordUser && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-himilo-950/40 px-5" onClick={() => setPasswordUser(null)}>
          <div
            className="w-full max-w-sm bg-white dark:bg-himilo-900 rounded-card shadow-card p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-lg">Change password</h2>
              <button className="text-himilo-950/40 hover:text-himilo-950" onClick={() => setPasswordUser(null)}>
                <MdClose size={20} />
              </button>
            </div>
            <p className="normal-case text-sm text-himilo-950/50 mb-4">
              Set a new password for {passwordUser.name}. They'll need to sign in with it next time.
            </p>

            {passwordError && (
              <div className="mb-3 px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{passwordError}</div>
            )}
            {passwordSuccess && (
              <div className="mb-3 px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm">{passwordSuccess}</div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <input
                required
                type="password"
                minLength={8}
                autoFocus
                placeholder="New password (min 8 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
              <button
                type="submit"
                disabled={resettingPassword}
                className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors disabled:opacity-60"
              >
                {resettingPassword ? 'Updating…' : 'Update password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
