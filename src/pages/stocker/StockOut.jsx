import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { stockerApi } from '../../api/stockerApi'
import { listBranches } from '../../api/branchesApi'
import { apiErrorMessage } from '../../api/client'

export default function StockOut() {
  const [items, setItems] = useState([])
  const [branches, setBranches] = useState([])
  const [lots, setLots] = useState([])
  const [loadingLots, setLoadingLots] = useState(false)
  const [form, setForm] = useState({ date: '', item: '', qty: '', lotId: '', branchId: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    stockerApi.inventory().then(setItems).catch(() => {})
    listBranches().then(setBranches).catch(() => {})
  }, [])

  // Whenever the item changes, reload the Lot dropdown to only show lots for
  // this item that still have quantity remaining — never a fixed list, and
  // never just "wherever it was created".
  useEffect(() => {
    if (!form.item) {
      setLots([])
      return
    }
    setLoadingLots(true)
    stockerApi.lotsForItem(form.item)
      .then((options) => {
        setLots(options)
        setForm((f) => (options.some((l) => String(l.lotId) === f.lotId) ? f : { ...f, lotId: '' }))
      })
      .catch(() => setLots([]))
      .finally(() => setLoadingLots(false))
  }, [form.item])

  const selectedLot = lots.find((l) => String(l.lotId) === form.lotId)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await stockerApi.stockOut({
        date: form.date,
        lotId: Number(form.lotId),
        quantity: Number(form.qty),
        branchId: Number(form.branchId),
      })
      setSuccess(`Recorded stock out — ${Number(form.qty).toLocaleString()} sent out.`)
      setForm({ ...form, qty: '', lotId: '' })
      // Quantities have shifted — refresh so the item/lot dropdowns reflect it.
      stockerApi.inventory().then(setItems).catch(() => {})
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not record the stock out.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="stocker" title="Stock Out" subtitle="Move stock out of the warehouse to a branch">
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
            {items.map((i) => (
              <option key={i.itemId} value={i.name}>{i.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">
            Lot {loadingLots && <span className="normal-case text-himilo-950/40">(loading…)</span>}
          </label>
          <select
            required
            disabled={!form.item}
            value={form.lotId}
            onChange={(e) => setForm({ ...form, lotId: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky disabled:opacity-50"
          >
            <option value="">{form.item ? 'Select lot' : 'Pick an item first'}</option>
            {lots.map((l) => (
              <option key={l.lotId} value={l.lotId}>
                {l.lotNumber} — {l.stockLocationName} — {l.remaining.toLocaleString()} remaining
              </option>
            ))}
          </select>
          {form.item && !loadingLots && lots.length === 0 && (
            <p className="normal-case text-xs text-himilo-500 mt-1">This item has no available quantity anywhere.</p>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Send to branch</label>
          <select
            required
            value={form.branchId}
            onChange={(e) => setForm({ ...form, branchId: e.target.value })}
            className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            <option value="">Select branch</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Quantity</label>
          <input
            type="number"
            min="0"
            max={selectedLot?.remaining}
            required
            value={form.qty}
            onChange={(e) => setForm({ ...form, qty: e.target.value })}
            className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          {selectedLot && (
            <p className="normal-case text-xs text-himilo-950/40 mt-1">{selectedLot.remaining.toLocaleString()} available in this lot</p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors mt-2 disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Record stock out'}
        </button>
      </form>
    </DashboardLayout>
  )
}
