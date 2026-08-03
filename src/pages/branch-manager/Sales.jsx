import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { branchManagerApi } from '../../api/branchManagerApi'
import { listCustomers } from '../../api/customersApi'
import { useAuth } from '../../context/AuthContext'
import { apiErrorMessage } from '../../api/client'

export default function Sales() {
  const { user } = useAuth()
  const [itemNames, setItemNames] = useState([])
  const [customers, setCustomers] = useState([])
  const [form, setForm] = useState({ date: '', item: '', qty: '', customer: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    branchManagerApi.inventory().then((rows) => setItemNames(rows.map((r) => r.item))).catch(() => {})
    if (user?.branchId) listCustomers(user.branchId).then(setCustomers).catch(() => {})
  }, [user])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await branchManagerApi.recordSale({
        date: form.date,
        itemName: form.item,
        quantity: Number(form.qty),
        customerName: form.customer || null,
      })
      setSuccess(`Recorded sale — ${Number(form.qty).toLocaleString()} of ${form.item}.`)
      setForm({ ...form, qty: '', customer: '' })
      if (user?.branchId) listCustomers(user.branchId).then(setCustomers).catch(() => {})
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not record the sale.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="branch-manager" title="Sales / Outgoing" subtitle="Record what leaves the branch">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}
      {success && <div className="px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm mb-4">{success}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-card shadow-card p-6 space-y-4 max-w-lg">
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
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Item name</label>
          <select
            required
            value={form.item}
            onChange={(e) => setForm({ ...form, item: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            <option value="">Select item</option>
            {itemNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Quantity</label>
            <input
              type="number"
              min="0"
              required
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
              className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Customer</label>
            <input
              list="sales-customer-options"
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
              placeholder="Search or type a new name"
              className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            />
            <datalist id="sales-customer-options">
              {customers.map((c) => <option key={c.id} value={c.name} />)}
            </datalist>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors mt-2 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Record sale'}
        </button>
      </form>
    </DashboardLayout>
  )
}
