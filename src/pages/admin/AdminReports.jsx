import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import { adminApi } from '../../api/adminApi'
import { apiErrorMessage } from '../../api/client'

export default function AdminReports() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    adminApi.allReports()
      .then(setRows)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load reports.')))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'item', label: 'Item' },
    { key: 'branch', label: 'Branch' },
    { key: 'warehouseStock', label: 'Warehouse Stock', render: (r) => <span className="font-mono">{r.warehouseStock}</span> },
    { key: 'issued', label: 'Total Issued', render: (r) => <span className="font-mono">{r.issued}</span> },
    { key: 'sold', label: 'Total Sold', render: (r) => <span className="font-mono">{r.sold}</span> },
  ]

  const totalsRow = {
    item: 'Grand Total',
    branch: '',
    warehouseStock: rows.reduce((s, r) => s + r.warehouseStock, 0),
    issued: rows.reduce((s, r) => s + r.issued, 0),
    sold: rows.reduce((s, r) => s + r.sold, 0),
  }

  return (
    <DashboardLayout role="admin" title="All Reports" subtitle="Every branch, every item, in one view">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}
      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading reports…</p>
      ) : (
        <DataTable columns={columns} rows={rows} totalsRow={totalsRow} />
      )}
    </DashboardLayout>
  )
}
