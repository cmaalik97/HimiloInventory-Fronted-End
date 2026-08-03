import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import { MdDeleteOutline, MdAddBusiness, MdClose } from 'react-icons/md'
import { adminApi } from '../../api/adminApi'
import { apiErrorMessage } from '../../api/client'

const emptyForm = { name: '', managerName: '' }

export default function AdminBranches() {
  const [branches, setBranches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  async function loadBranches() {
    setLoading(true)
    setError('')
    try {
      setBranches(await adminApi.listBranches())
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load branches.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBranches()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await adminApi.createBranch(form)
      setForm(emptyForm)
      setShowForm(false)
      await loadBranches()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create the branch.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this branch? This cannot be undone.')) return
    try {
      await adminApi.deleteBranch(id)
      await loadBranches()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the branch.'))
    }
  }

  const columns = [
    { key: 'name', label: 'Branch' },
    { key: 'managerName', label: 'Branch Manager' },
  ]

  return (
    <DashboardLayout role="admin" title="Branches" subtitle="Manage branch locations and managers">
      {error && (
        <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors"
        >
          {showForm ? <MdClose size={18} /> : <MdAddBusiness size={18} />}
          {showForm ? 'Cancel' : 'Add branch'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-card shadow-card p-5 md:p-6 grid sm:grid-cols-2 gap-4 max-w-xl">
          <input
            required
            placeholder="Branch name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <input
            placeholder="Branch manager's name"
            value={form.managerName}
            onChange={(e) => setForm({ ...form, managerName: e.target.value })}
            className="px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <button
            type="submit"
            disabled={saving}
            className="sm:col-span-2 py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create branch'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading branches…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={branches}
          actions={(row) => (
            <div className="flex items-center gap-2 text-himilo-950/50">
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row.id)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}
    </DashboardLayout>
  )
}
