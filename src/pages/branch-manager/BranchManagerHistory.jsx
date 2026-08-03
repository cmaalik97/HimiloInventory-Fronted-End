import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import Modal from '../../components/Modal'
import { MdDeleteOutline, MdEdit } from 'react-icons/md'
import { branchManagerApi } from '../../api/branchManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function BranchManagerHistory() {
  const [tab, setTab] = useState('sales')
  const [itemFilter, setItemFilter] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [sales, setSales] = useState([])
  const [accepted, setAccepted] = useState([])
  const [remainingStock, setRemainingStock] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editingRow, setEditingRow] = useState(null)
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [salesRows, acceptedRows, remainingRows] = await Promise.all([
        branchManagerApi.salesHistory(from || undefined, to || undefined),
        branchManagerApi.acceptanceHistory(from || undefined, to || undefined),
        branchManagerApi.remainingStockHistory(from || undefined, to || undefined),
      ])
      setSales(salesRows)
      setAccepted(acceptedRows)
      setRemainingStock(remainingRows)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load history.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to])

  const itemNames = useMemo(() => {
    const names = new Set([
      ...sales.map((r) => r.item.name),
      ...accepted.map((r) => r.item.name),
      ...remainingStock.map((r) => r.item.name),
    ])
    return [...names]
  }, [sales, accepted, remainingStock])

  const salesColumns = [
    { key: 'date', label: 'Date' },
    { key: 'item', label: 'Item', render: (r) => r.item.name },
    { key: 'quantity', label: 'Quantity', render: (r) => <span className="font-mono">{r.quantity.toLocaleString()}</span> },
    { key: 'customer', label: 'Customer', render: (r) => r.customer?.name || '—' },
  ]

  const acceptedColumns = [
    { key: 'date', label: 'Date' },
    { key: 'item', label: 'Item', render: (r) => r.item.name },
    { key: 'lotNumber', label: 'Lot', render: (r) => <span className="font-mono">{r.lotNumber}</span> },
    { key: 'quantity', label: 'Quantity', render: (r) => <span className="font-mono">{r.quantity.toLocaleString()}</span> },
  ]

  const remainingColumns = [
    { key: 'date', label: 'Date' },
    { key: 'item', label: 'Item', render: (r) => r.item.name },
    { key: 'quantity', label: 'Quantity', render: (r) => <span className="font-mono">{r.quantity.toLocaleString()}</span> },
    { key: 'notes', label: 'Notes', render: (r) => r.notes || '—' },
  ]

  const baseRows = tab === 'sales' ? sales : tab === 'accepted' ? accepted : remainingStock
  const columns = tab === 'sales' ? salesColumns : tab === 'accepted' ? acceptedColumns : remainingColumns
  const rows = itemFilter ? baseRows.filter((r) => r.item.name === itemFilter) : baseRows

  const totalsRow = {
    date: 'Grand Total',
    item: '',
    lotNumber: '',
    customer: '',
    notes: '',
    quantity: rows.reduce((s, r) => s + r.quantity, 0).toLocaleString(),
  }

  async function handleDelete(row) {
    if (!window.confirm('Delete this record? This cannot be undone.')) return
    try {
      if (tab === 'sales') {
        await branchManagerApi.deleteSale(row.id)
      } else if (tab === 'accepted') {
        await branchManagerApi.deleteAcceptance(row.id)
      } else {
        await branchManagerApi.deleteRemainingStock(row.id)
      }
      await loadData()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the record.'))
    }
  }

  function startEdit(row) {
    setModalError('')
    if (tab === 'sales') {
      setEditingRow({ id: row.id, date: row.date, itemName: row.item.name, quantity: row.quantity, customerName: row.customer?.name || '' })
    } else {
      setEditingRow({ id: row.id, date: row.date, item: row.item.name, lotNumber: row.lotNumber, quantity: row.quantity })
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    setSaving(true)
    setModalError('')
    try {
      if (tab === 'sales') {
        await branchManagerApi.updateSale(editingRow.id, {
          date: editingRow.date,
          itemName: editingRow.itemName,
          quantity: Number(editingRow.quantity),
          customerName: editingRow.customerName || null,
        })
      } else {
        await branchManagerApi.updateAcceptance(editingRow.id, {
          lotNumber: editingRow.lotNumber,
          quantity: Number(editingRow.quantity),
        })
      }
      setEditingRow(null)
      await loadData()
    } catch (err) {
      setModalError(apiErrorMessage(err, 'Could not save the changes.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="branch-manager" title="History" subtitle="Sales, acceptances, and remaining stock for this branch">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-himilo-950/[0.05] rounded-full p-1">
          {[
            { key: 'sales', label: `Sales (${sales.length})` },
            { key: 'accepted', label: `Accepted (${accepted.length})` },
            { key: 'remaining', label: `Remaining Stock (${remainingStock.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                tab === t.key ? 'bg-white shadow-card text-himilo-950' : 'text-himilo-950/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading history…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          totalsRow={totalsRow}
          filterSlot={
            <select
              value={itemFilter}
              onChange={(e) => setItemFilter(e.target.value)}
              className="px-3 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            >
              <option value="">All items</option>
              {itemNames.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          }
          actions={(row) => (
            <div className="flex items-center gap-2 text-himilo-950/50">
              {tab !== 'remaining' && (
                <button className="hover:text-sky-600" aria-label="Edit" onClick={() => startEdit(row)}>
                  <MdEdit size={17} />
                </button>
              )}
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={!!editingRow} onClose={() => setEditingRow(null)} title={tab === 'sales' ? 'Edit sale' : 'Edit acceptance'}>
        {editingRow && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {modalError && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{modalError}</div>}

            {tab === 'sales' ? (
              <>
                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Date</label>
                  <input
                    type="date"
                    required
                    value={editingRow.date}
                    onChange={(e) => setEditingRow({ ...editingRow, date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Item name</label>
                  <input
                    required
                    list="edit-sale-item-options"
                    value={editingRow.itemName}
                    onChange={(e) => setEditingRow({ ...editingRow, itemName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  />
                  <datalist id="edit-sale-item-options">
                    {itemNames.map((name) => <option key={name} value={name} />)}
                  </datalist>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Quantity</label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={editingRow.quantity}
                      onChange={(e) => setEditingRow({ ...editingRow, quantity: e.target.value })}
                      className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Customer</label>
                    <input
                      value={editingRow.customerName}
                      onChange={(e) => setEditingRow({ ...editingRow, customerName: e.target.value })}
                      placeholder="Optional"
                      className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-himilo-950/[0.03] rounded-lg p-3">
                  <p className="text-xs text-himilo-950/45 uppercase tracking-wide">Item (from the original shipment)</p>
                  <p className="text-sm font-medium mt-1">{editingRow.item}</p>
                </div>
                <p className="normal-case text-xs text-himilo-950/40">
                  Date and item come from the original shipment and can't be changed here — only the lot number and quantity.
                </p>
                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Lot number</label>
                  <input
                    required
                    value={editingRow.lotNumber}
                    onChange={(e) => setEditingRow({ ...editingRow, lotNumber: e.target.value })}
                    className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingRow.quantity}
                    onChange={(e) => setEditingRow({ ...editingRow, quantity: e.target.value })}
                    className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  />
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  )
}
