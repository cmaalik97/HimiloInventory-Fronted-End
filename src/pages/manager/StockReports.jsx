import { useEffect, useState, Fragment } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DownloadButton from '../../components/DownloadButton'
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md'
import { managerApi } from '../../api/managerApi'
import { downloadTextReport } from '../../utils/downloadReport'
import { apiErrorMessage } from '../../api/client'

export default function StockReports() {
  const [stockRows, setStockRows] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [detailRows, setDetailRows] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    managerApi.stockReports()
      .then(setStockRows)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load stock reports.')))
      .finally(() => setLoading(false))
  }, [])

  async function toggleExpand(stockName) {
    if (expanded === stockName) {
      setExpanded(null)
      return
    }
    setExpanded(stockName)
    if (!detailRows[stockName]) {
      try {
        const detail = await managerApi.stockDetail(stockName)
        setDetailRows((prev) => ({ ...prev, [stockName]: detail }))
      } catch (err) {
        setError(apiErrorMessage(err, 'Could not load stock detail.'))
      }
    }
  }

  const grandTotalQty = stockRows.reduce((s, r) => s + r.totalQty, 0)

  function handleDownload() {
    downloadTextReport(
      'stock-reports.txt',
      'Himilo WareHouse — Stock Reports',
      [
        { key: 'stockName', label: 'Stock Name', value: (r) => r.stockName },
        { key: 'itemCount', label: 'Items', value: (r) => r.itemCount },
        { key: 'totalQty', label: 'Total Qty', value: (r) => r.totalQty },
      ],
      stockRows,
      { stockName: 'Grand Total', itemCount: '', totalQty: grandTotalQty },
    )
  }

  return (
    <DashboardLayout role="manager" title="Stock Reports" subtitle="Every stock location and what it holds">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}

      <div className="flex justify-end mb-4">
        <DownloadButton onClick={handleDownload} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading stock reports…</p>
      ) : (
        <div className="bg-white rounded-card shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-himilo-950/45 text-xs uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Stock Name</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Items</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Total Qty</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {stockRows.map((row) => {
                  const isOpen = expanded === row.stockName
                  const items = detailRows[row.stockName] || []
                  return (
                    <Fragment key={row.stockName}>
                      <tr className="border-t border-himilo-950/5">
                        <td className="px-5 py-3 whitespace-nowrap font-medium">{row.stockName}</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono">{row.itemCount} Items</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono">{row.totalQty.toLocaleString()}</td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <button
                            onClick={() => toggleExpand(row.stockName)}
                            className="inline-flex items-center gap-1 text-sky-600 text-sm font-medium hover:text-sky-700"
                          >
                            View
                            {isOpen ? <MdKeyboardArrowUp size={16} /> : <MdKeyboardArrowDown size={16} />}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-himilo-950/[0.02]">
                          <td colSpan={4} className="px-5 py-4">
                            <div className="space-y-2">
                              {items.length === 0 && (
                                <p className="normal-case text-himilo-950/40 text-sm">No items recorded for this stock yet.</p>
                              )}
                              {items.map((item, i) => (
                                <div key={i} className="flex items-center justify-between text-sm max-w-md">
                                  <span className="normal-case">{item.item}</span>
                                  <span className="font-mono text-xs bg-himilo-950/[0.05] px-2 py-1 rounded-full">{item.lotNumber}</span>
                                  <span className="font-mono font-medium">{item.qty.toLocaleString()}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-himilo-950/10 bg-himilo-950/[0.02] font-semibold">
                  <td className="px-5 py-3">Grand Total Quantity</td>
                  <td className="px-5 py-3" />
                  <td className="px-5 py-3 font-mono">{grandTotalQty.toLocaleString()}</td>
                  <td className="px-5 py-3" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
