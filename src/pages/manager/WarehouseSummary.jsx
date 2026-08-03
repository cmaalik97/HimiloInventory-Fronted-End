import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import DownloadButton from '../../components/DownloadButton'
import { MdInventory2, MdOutlineOutbox, MdPointOfSale, MdOutlineAddBox } from 'react-icons/md'
import { managerApi } from '../../api/managerApi'
import { downloadTextReport } from '../../utils/downloadReport'
import { apiErrorMessage } from '../../api/client'

export default function WarehouseSummary() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [summary, setSummary] = useState(null)
  const [stockRows, setStockRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([managerApi.warehouseSummary(), managerApi.stockReports()])
      .then(([s, rows]) => {
        setSummary(s)
        setStockRows(rows)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the summary.')))
      .finally(() => setLoading(false))
  }, [])

  const columns = [
    { key: 'stockName', label: 'Stock Name' },
    { key: 'totalQty', label: 'Total Yard', render: (r) => <span className="font-mono">{r.totalQty.toLocaleString()}</span> },
    { key: 'itemCount', label: 'Number of Items', render: (r) => <span className="font-mono">{r.itemCount}</span> },
  ]

  const totalsRow = {
    stockName: 'Grand Total',
    totalQty: stockRows.reduce((s, r) => s + r.totalQty, 0).toLocaleString(),
    itemCount: stockRows.reduce((s, r) => s + r.itemCount, 0),
  }

  function handleDownload() {
    downloadTextReport(
      'warehouse-summary.txt',
      'Himilo WareHouse — Warehouse Summary',
      [
        { key: 'stockName', label: 'Stock Name', value: (r) => r.stockName },
        { key: 'totalQty', label: 'Total Yard', value: (r) => r.totalQty },
        { key: 'itemCount', label: 'Items', value: (r) => r.itemCount },
      ],
      stockRows,
      { stockName: 'Grand Total', totalQty: totalsRow.totalQty, itemCount: totalsRow.itemCount },
    )
  }

  return (
    <DashboardLayout role="manager" title="Warehouse Summary" subtitle="Company-wide">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-card shadow-card p-4">
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
        <DownloadButton onClick={handleDownload} />
      </div>

      {loading || !summary ? (
        <p className="text-sm text-himilo-950/50">Loading summary…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard label="Total Inventory" value={summary.totalInventory.toLocaleString()} icon={MdInventory2} tone="dark" />
            <StatCard label="Total Items" value={summary.totalItems} icon={MdOutlineAddBox} tone="sky" />
            <StatCard label="Total Issued" value={summary.totalIssued.toLocaleString()} icon={MdOutlineOutbox} tone="sky" />
            <StatCard label="Total Sold" value={summary.totalSold.toLocaleString()} icon={MdPointOfSale} tone="red" />
          </div>

          <DataTable columns={columns} rows={stockRows} totalsRow={totalsRow} />
        </>
      )}
    </DashboardLayout>
  )
}
