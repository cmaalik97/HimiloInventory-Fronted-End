import { useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import DownloadButton from '../../components/DownloadButton'
import { managerApi } from '../../api/managerApi'
import { downloadTextReport } from '../../utils/downloadReport'
import { apiErrorMessage } from '../../api/client'

export default function ItemReports() {
  const [itemFilter, setItemFilter] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    managerApi.itemReports()
      .then(setRows)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load item reports.')))
      .finally(() => setLoading(false))
  }, [])

  const itemNames = useMemo(() => rows.map((r) => r.item), [rows])
  const filtered = itemFilter ? rows.filter((r) => r.item === itemFilter) : rows

  const columns = [
    { key: 'item', label: 'Item Name' },
    { key: 'warehouseStock', label: 'In Warehouse', render: (r) => <span className="font-mono">{r.warehouseStock.toLocaleString()}</span> },
    { key: 'totalStockedOut', label: 'Stocked Out', render: (r) => <span className="font-mono">{r.totalStockedOut.toLocaleString()}</span> },
    { key: 'totalSold', label: 'Sold', render: (r) => <span className="font-mono">{r.totalSold.toLocaleString()}</span> },
    { key: 'availableAcrossBranches', label: 'Available (All Branches)', render: (r) => <span className="font-mono">{r.availableAcrossBranches.toLocaleString()}</span> },
  ]

  const totalsRow = {
    item: 'Grand Total',
    warehouseStock: filtered.reduce((s, r) => s + r.warehouseStock, 0).toLocaleString(),
    totalStockedOut: filtered.reduce((s, r) => s + r.totalStockedOut, 0).toLocaleString(),
    totalSold: filtered.reduce((s, r) => s + r.totalSold, 0).toLocaleString(),
    availableAcrossBranches: filtered.reduce((s, r) => s + r.availableAcrossBranches, 0).toLocaleString(),
  }

  function handleDownload() {
    downloadTextReport(
      'item-reports.txt',
      'Himilo WareHouse — Item Reports',
      [
        { key: 'item', label: 'Item', value: (r) => r.item },
        { key: 'warehouseStock', label: 'In Warehouse', value: (r) => r.warehouseStock },
        { key: 'totalStockedOut', label: 'Stocked Out', value: (r) => r.totalStockedOut },
        { key: 'totalSold', label: 'Sold', value: (r) => r.totalSold },
        { key: 'availableAcrossBranches', label: 'Available (Branches)', value: (r) => r.availableAcrossBranches },
      ],
      filtered,
      totalsRow,
    )
  }

  return (
    <DashboardLayout role="manager" title="Item Reports" subtitle="One row per item, company-wide">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={itemFilter}
            onChange={(e) => setItemFilter(e.target.value)}
            className="px-3 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          >
            <option value="">All items</option>
            {itemNames.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
          <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
        </div>
        <DownloadButton onClick={handleDownload} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading item reports…</p>
      ) : (
        <DataTable columns={columns} rows={filtered} totalsRow={totalsRow} />
      )}
    </DashboardLayout>
  )
}
