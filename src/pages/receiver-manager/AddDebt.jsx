import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { receiverManagerApi } from '../../api/receiverManagerApi'
import { listBranches } from '../../api/branchesApi'
import { listCustomers } from '../../api/customersApi'
import { apiErrorMessage } from '../../api/client'

const emptyForm = { date: '', customer: '', branchId: '', amount: '', note: '' }

export default function AddDebt() {
  const [branches, setBranches] = useState([])
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    listBranches().then(setBranches).catch(() => {})
  }, [])

  useEffect(() => {
    if (form.branchId) {
      listCustomers(form.branchId).then(setCustomers).catch(() => {})
    } else {
      setCustomers([])
    }
  }, [form.branchId])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await receiverManagerApi.addDebt({
        date: form.date,
        customerName: form.customer,
        branchId: Number(form.branchId),
        amount: Number(form.amount),
        note: form.note || null,
      })
      setSuccess(`Recorded $${form.amount} owed by ${form.customer}.`)
      setForm({ ...form, customer: '', amount: '', note: '' })
      listCustomers(form.branchId).then(setCustomers).catch(() => {})
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not record the debt.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="receiver-manager" title="Add Debt" subtitle="Record a new debt owed by a customer">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}
      {success && <div className="px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm mb-4">{success}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-card shadow-card p-5 md:p-6 space-y-4 max-w-lg">
        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Date</label>
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Branch</label>
          <select
            required
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value, customer: '' })}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            <option value="">Select branch</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Customer</label>
          <input
            required
            list="debt-customer-options"
            disabled={!form.branchId}
            value={form.customer}
            onChange={(e) => setForm({ ...form, customer: e.target.value })}
            placeholder={form.branchId ? 'Search or type a new name' : 'Pick a branch first'}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky disabled:opacity-50"
          />
          <datalist id="debt-customer-options">
            {customers.map((c) => <option key={c.id} value={c.name} />)}
          </datalist>
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Amount owed</label>
          <input
            type="number"
            min="0"
            required
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Note (optional)</label>
          <input
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="e.g. KITKO — credit sale"
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors mt-2 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Record debt'}
        </button>
      </form>
    </DashboardLayout>
  )
}
