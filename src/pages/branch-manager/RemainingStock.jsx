import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { branchManagerApi } from '../../api/branchManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function RemainingStock() {
  const [itemNames, setItemNames] = useState([])
  const [form, setForm] = useState({ date: '', item: '', qty: '', notes: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    branchManagerApi.inventory().then((rows) => setItemNames(rows.map((r) => r.item))).catch(() => {})
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await branchManagerApi.recordRemainingStock({
        date: form.date,
        itemName: form.item,
        quantity: Number(form.qty),
        notes: form.notes || null,
      })
      setSuccess(`Recorded ${Number(form.qty).toLocaleString()} remaining ${form.item} — added to branch inventory.`)
      // Stay on this page; only clear quantity/notes so the manager can log
      // another item quickly without re-entering the date.
      setForm({ ...form, qty: '', notes: '' })
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not record the remaining stock.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="branch-manager" title="Remaining Stock" subtitle="Record product left over in the branch after operations">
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

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Quantity (Yards)</label>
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
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Notes (Optional)</label>
          <textarea
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any details worth noting"
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors mt-2 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Record remaining stock'}
        </button>
      </form>
    </DashboardLayout>
  )
}
