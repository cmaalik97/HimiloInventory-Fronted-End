import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { MdAddCircleOutline, MdDeleteOutline } from 'react-icons/md'
import { stockerApi } from '../../api/stockerApi'
import { listStockLocations } from '../../api/stockLocationsApi'
import { apiErrorMessage } from '../../api/client'

let idCounter = 1
function newLotRow() {
  return { rowId: idCounter++, lot: '', stock: '', qty: '' }
}

export default function CreateItem() {
  const [stockOptions, setStockOptions] = useState([])
  const [form, setForm] = useState({ date: '', itemName: '' })
  const [lotRows, setLotRows] = useState([newLotRow()])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    listStockLocations().then(setStockOptions).catch(() => {})
  }, [])

  function updateRow(rowId, field, value) {
    setLotRows((rows) => rows.map((r) => (r.rowId === rowId ? { ...r, [field]: value } : r)))
  }

  function addRow() {
    setLotRows((rows) => [...rows, newLotRow()])
  }

  function removeRow(rowId) {
    setLotRows((rows) => (rows.length > 1 ? rows.filter((r) => r.rowId !== rowId) : rows))
  }

  const totalYard = lotRows.reduce((sum, r) => sum + (Number(r.qty) || 0), 0)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await stockerApi.createItem({
        date: form.date,
        itemName: form.itemName,
        imageUrl: null,
        lots: lotRows.map((r) => ({
          lotNumber: r.lot,
          stockLocationName: r.stock,
          quantity: Number(r.qty),
        })),
      })
      setSuccess(`Saved ${form.itemName} — ${totalYard.toLocaleString()} yard across ${lotRows.length} lot${lotRows.length > 1 ? 's' : ''}.`)
      setForm({ date: form.date, itemName: '' })
      setLotRows([newLotRow()])
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save the item.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="stocker" title="Create Item" subtitle="Log new stock into the warehouse">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}
      {success && <div className="px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm mb-4">{success}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-card shadow-card p-6 space-y-6 max-w-3xl">
        <div className="grid sm:grid-cols-2 gap-4">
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
            <input
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g. KITKO"
              className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-medium text-himilo-950/60">
              Lot numbers &amp; stock locations
            </label>
            <p className="normal-case text-xs text-himilo-950/40">One item can span several lots and stocks</p>
          </div>

          <div className="space-y-3">
            {lotRows.map((row, i) => (
              <div key={row.rowId} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-3 items-center">
                <input
                  required
                  value={row.lot}
                  onChange={(e) => updateRow(row.rowId, 'lot', e.target.value)}
                  placeholder={`Lot ${i + 1}, e.g. LOT-29${i}1`}
                  className="font-mono px-3 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
                <select
                  required
                  value={row.stock}
                  onChange={(e) => updateRow(row.rowId, 'stock', e.target.value)}
                  className="px-3 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                >
                  <option value="">Stock location</option>
                  {stockOptions.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                </select>
                <input
                  type="number"
                  min="0"
                  required
                  value={row.qty}
                  onChange={(e) => updateRow(row.rowId, 'qty', e.target.value)}
                  placeholder="Quantity"
                  className="font-mono px-3 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
                <button
                  type="button"
                  onClick={() => removeRow(row.rowId)}
                  className="w-9 h-9 rounded-lg flex items-center justify-center text-himilo-950/40 hover:text-himilo-500 hover:bg-himilo-500/5"
                  aria-label="Remove row"
                >
                  <MdDeleteOutline size={18} />
                </button>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={addRow}
            className="inline-flex items-center gap-2 text-sm font-medium text-sky-600 mt-3 hover:text-sky-700"
          >
            <MdAddCircleOutline size={18} />
            Add another lot / stock
          </button>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-himilo-950/5">
          <p className="text-sm text-himilo-950/60">
            Total Yard: <span className="font-mono font-semibold text-himilo-950">{totalYard.toLocaleString()}</span>
          </p>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save item'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  )
}
