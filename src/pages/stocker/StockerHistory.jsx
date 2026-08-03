import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import Modal from '../../components/Modal'
import { MdDeleteOutline, MdEdit } from 'react-icons/md'
import { stockerApi } from '../../api/stockerApi'
import { listStockLocations } from '../../api/stockLocationsApi'
import { listBranches } from '../../api/branchesApi'
import { apiErrorMessage } from '../../api/client'

export default function StockerHistory() {
  const [tab, setTab] = useState('created')
  const [itemFilter, setItemFilter] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [created, setCreated] = useState([])
  const [stockedOut, setStockedOut] = useState([])
  const [stockLocations, setStockLocations] = useState([])
  const [branches, setBranches] = useState([])
  const [editLots, setEditLots] = useState([]) // lot options for whichever item is selected in the edit modal
  const [loadingEditLots, setLoadingEditLots] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editingRow, setEditingRow] = useState(null)
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  const itemNames = useMemo(() => {
    const names = new Set([...created.map((r) => r.item.name), ...stockedOut.map((r) => r.item.name)])
    return [...names]
  }, [created, stockedOut])

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [createdRows, stockedOutRows] = await Promise.all([
        stockerApi.createdHistory(from || undefined, to || undefined),
        stockerApi.stockedOutHistory(from || undefined, to || undefined),
      ])
      setCreated(createdRows)
      setStockedOut(stockedOutRows)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load history.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    listStockLocations().then(setStockLocations).catch(() => {})
    listBranches().then(setBranches).catch(() => {})
  }, [])

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to])

  const createdColumns = [
    { key: 'date', label: 'Date' },
    { key: 'item', label: 'Item', render: (r) => r.item.name },
    { key: 'lotNumber', label: 'Lot', render: (r) => <span className="font-mono">{r.lotNumber}</span> },
    { key: 'quantity', label: 'Quantity', render: (r) => <span className="font-mono">{r.quantity.toLocaleString()}</span> },
    { key: 'stockLocation', label: 'Stock', render: (r) => r.stockLocation.name },
  ]

  const stockedOutColumns = [
    { key: 'date', label: 'Date' },
    { key: 'item', label: 'Item', render: (r) => r.item.name },
    { key: 'lotNumber', label: 'Lot', render: (r) => <span className="font-mono">{r.lotNumber || '—'}</span> },
    { key: 'quantity', label: 'Quantity', render: (r) => <span className="font-mono">{r.quantity.toLocaleString()}</span> },
    { key: 'stockLocation', label: 'Stock', render: (r) => r.stockLocation.name },
    { key: 'branch', label: 'Sent To', render: (r) => r.branch?.name || '—' },
  ]

  const baseRows = tab === 'created' ? created : stockedOut
  const columns = tab === 'created' ? createdColumns : stockedOutColumns
  const rows = itemFilter ? baseRows.filter((r) => r.item.name === itemFilter) : baseRows

  const totalsRow = {
    date: 'Grand Total',
    item: '',
    lotNumber: '',
    stockLocation: '',
    branch: '',
    quantity: rows.reduce((s, r) => s + r.quantity, 0).toLocaleString(),
  }

  async function handleDelete(row) {
    if (!window.confirm('Delete this record? This cannot be undone.')) return
    try {
      if (tab === 'created') {
        await stockerApi.deleteCreatedEntry(row.id)
      } else {
        await stockerApi.deleteStockOutEntry(row.id)
      }
      await loadData()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the record.'))
    }
  }

  function loadLotsForEdit(itemName, currentLotId, currentLotLabel, currentStockName) {
    setLoadingEditLots(true)
    stockerApi.lotsForItem(itemName)
      .then((options) => {
        const hasCurrentLot = options.some((l) => l.lotId === currentLotId)
        setEditLots(
          hasCurrentLot || !currentLotId
            ? options
            : [...options, { lotId: currentLotId, lotNumber: currentLotLabel, stockLocationName: currentStockName, remaining: 0 }],
        )
      })
      .catch(() => setEditLots([]))
      .finally(() => setLoadingEditLots(false))
  }

  function startEdit(row) {
    setModalError('')
    if (tab === 'created') {
      setEditingRow({
        id: row.id,
        date: row.date,
        itemName: row.item.name,
        lotNumber: row.lotNumber,
        quantity: row.quantity,
        stockLocationName: row.stockLocation.name,
      })
    } else {
      setEditingRow({
        id: row.id,
        date: row.date,
        itemName: row.item.name,
        quantity: row.quantity,
        lotId: row.lotId ? String(row.lotId) : '',
        branchId: row.branch?.id ? String(row.branch.id) : '',
      })
      loadLotsForEdit(row.item.name, row.lotId, row.lotNumber, row.stockLocation.name)
    }
  }

  function handleEditItemChange(itemName) {
    setEditingRow({ ...editingRow, itemName, lotId: '' })
    loadLotsForEdit(itemName, null, null, null)
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    setSaving(true)
    setModalError('')
    try {
      if (tab === 'created') {
        await stockerApi.updateCreatedEntry(editingRow.id, {
          date: editingRow.date,
          itemName: editingRow.itemName,
          lotNumber: editingRow.lotNumber,
          stockLocationName: editingRow.stockLocationName,
          quantity: Number(editingRow.quantity),
        })
      } else {
        await stockerApi.updateStockOutEntry(editingRow.id, {
          date: editingRow.date,
          quantity: Number(editingRow.quantity),
          lotId: Number(editingRow.lotId),
          branchId: Number(editingRow.branchId),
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
    <DashboardLayout role="stocker" title="History" subtitle="Everything created and stocked out">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-himilo-950/[0.05] rounded-full p-1">
          {[
            { key: 'created', label: `Created (${created.length})` },
            { key: 'stockedOut', label: `Stocked out (${stockedOut.length})` },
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
              <button className="hover:text-sky-600" aria-label="Edit" onClick={() => startEdit(row)}>
                <MdEdit size={17} />
              </button>
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={!!editingRow} onClose={() => setEditingRow(null)} title={tab === 'created' ? 'Edit created item' : 'Edit stock out'}>
        {editingRow && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {modalError && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{modalError}</div>}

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
              {tab === 'created' ? (
                <input
                  required
                  list="edit-item-options"
                  value={editingRow.itemName}
                  onChange={(e) => setEditingRow({ ...editingRow, itemName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
              ) : (
                <select
                  required
                  value={editingRow.itemName}
                  onChange={(e) => handleEditItemChange(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                >
                  {itemNames.map((name) => <option key={name} value={name}>{name}</option>)}
                </select>
              )}
              <datalist id="edit-item-options">
                {itemNames.map((name) => <option key={name} value={name} />)}
              </datalist>
            </div>

            {tab === 'created' && (
              <div>
                <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Lot number</label>
                <input
                  required
                  value={editingRow.lotNumber}
                  onChange={(e) => setEditingRow({ ...editingRow, lotNumber: e.target.value })}
                  className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
              </div>
            )}

            {tab === 'created' ? (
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
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Stock location</label>
                  <select
                    required
                    value={editingRow.stockLocationName}
                    onChange={(e) => setEditingRow({ ...editingRow, stockLocationName: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  >
                    {stockLocations.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">
                    Lot {loadingEditLots && <span className="normal-case text-himilo-950/40">(loading…)</span>}
                  </label>
                  <select
                    required
                    value={editingRow.lotId}
                    onChange={(e) => setEditingRow({ ...editingRow, lotId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  >
                    <option value="">Select lot</option>
                    {editLots.map((l) => (
                      <option key={l.lotId} value={l.lotId}>
                        {l.lotNumber} — {l.stockLocationName} — {l.remaining.toLocaleString()} remaining
                      </option>
                    ))}
                  </select>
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

                <div>
                  <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Sent to branch</label>
                  <select
                    required
                    value={editingRow.branchId}
                    onChange={(e) => setEditingRow({ ...editingRow, branchId: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                  >
                    <option value="">Select branch</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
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
