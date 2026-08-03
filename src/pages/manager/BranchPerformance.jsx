import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import DownloadButton from '../../components/DownloadButton'
import { managerApi } from '../../api/managerApi'
import { downloadTextReport } from '../../utils/downloadReport'
import { apiErrorMessage } from '../../api/client'

// Placeholder for the latest accounting closing date — this would come from the backend.
const LATEST_CLOSING_DATE = '2025-08-01'

export default function BranchPerformance() {
  const [from, setFrom] = useState(LATEST_CLOSING_DATE)
  const [to, setTo] = useState(new Date().toISOString().slice(0, 10))
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    managerApi.branchPerformance()
      .then(setRows)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load branch performance.')))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'branch', label: 'Branch Name' },
    { key: 'received', label: 'Inventory Received', render: (r) => <span className="font-mono">{r.received.toLocaleString()}</span> },
    { key: 'sold', label: 'Inventory Sold', render: (r) => <span className="font-mono">{r.sold.toLocaleString()}</span> },
    { key: 'currentInventory', label: 'Current Branch Inventory', render: (r) => <span className="font-mono">{r.currentInventory.toLocaleString()}</span> },
    { key: 'outstandingDebt', label: 'Outstanding Debt', render: (r) => <span className="font-mono text-himilo-500">${Number(r.outstandingDebt).toLocaleString()}</span> },
  ]

  const totalsRow = {
    branch: 'Grand Total',
    received: rows.reduce((s, r) => s + r.received, 0).toLocaleString(),
    sold: rows.reduce((s, r) => s + r.sold, 0).toLocaleString(),
    currentInventory: rows.reduce((s, r) => s + r.currentInventory, 0).toLocaleString(),
    outstandingDebt: '',
  }

  function handleDownload() {
    downloadTextReport(
      'branch-performance.txt',
      'Himilo WareHouse — Branch Performance',
      [
        { key: 'branch', label: 'Branch', value: (r) => r.branch },
        { key: 'received', label: 'Received', value: (r) => r.received },
        { key: 'sold', label: 'Sold', value: (r) => r.sold },
        { key: 'currentInventory', label: 'Current Inventory', value: (r) => r.currentInventory },
        { key: 'outstandingDebt', label: 'Outstanding Debt', value: (r) => `$${Number(r.outstandingDebt)}` },
      ],
      rows,
      totalsRow,
    )
  }

  return (
    <DashboardLayout role="manager" title="Branch Performance" subtitle="Every branch, from the latest closing date">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-card shadow-card p-4">
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
        <DownloadButton onClick={handleDownload} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading branch performance…</p>
      ) : (
        <DataTable columns={columns} rows={rows} totalsRow={totalsRow} />
      )}
    </DashboardLayout>
  )
}
