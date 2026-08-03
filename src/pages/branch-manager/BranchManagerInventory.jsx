import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import { branchManagerApi } from '../../api/branchManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function BranchManagerInventory() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    branchManagerApi.inventory()
      .then(setRows)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load inventory.')))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'item', label: 'Item' },
    { key: 'warehouseYard', label: 'Warehouse Yard', render: (r) => <span className="font-mono">{r.warehouseYard.toLocaleString()}</span> },
    { key: 'branchYard', label: 'Branch Yard', render: (r) => <span className="font-mono">{r.branchYard.toLocaleString()}</span> },
  ]

  const totalsRow = {
    item: 'Grand Total',
    warehouseYard: rows.reduce((s, r) => s + r.warehouseYard, 0).toLocaleString(),
    branchYard: rows.reduce((s, r) => s + r.branchYard, 0).toLocaleString(),
  }

  return (
    <DashboardLayout role="branch-manager" title="View Inventory" subtitle="Warehouse and branch stock, side by side">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="bg-white rounded-card shadow-card p-4">
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading inventory…</p>
      ) : (
        <DataTable columns={columns} rows={rows} totalsRow={totalsRow} />
      )}
    </DashboardLayout>
  )
}
