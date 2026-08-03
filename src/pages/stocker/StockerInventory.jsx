import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DateRangeFilter from '../../components/DateRangeFilter'
import { MdInventory2 } from 'react-icons/md'
import { stockerApi } from '../../api/stockerApi'
import { apiErrorMessage } from '../../api/client'

export default function StockerInventory() {
  const [items, setItems] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    stockerApi.inventory()
      .then((data) => {
        setItems(data)
        setExpanded(data[0]?.itemId ?? null)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load inventory.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout role="stocker" title="View Inventory" subtitle="Every item, lot, and stock location">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="bg-white rounded-card shadow-card p-4">
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading inventory…</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {items.map((item) => {
            const isOpen = expanded === item.itemId
            return (
              <div key={item.itemId} className="bg-white rounded-card shadow-card overflow-hidden">
                <div className="h-32 bg-himilo-950/[0.05] flex items-center justify-center text-himilo-950/25">
                  <MdInventory2 size={36} />
                </div>
                <div className="p-5">
                  <p className="font-display text-base">{item.name}</p>
                  <p className="normal-case text-xs text-himilo-950/50 mt-1">
                    Total Yard: <span className="font-mono text-himilo-950">{item.totalYard.toLocaleString()}</span>
                  </p>

                  <button
                    onClick={() => setExpanded(isOpen ? null : item.itemId)}
                    className="mt-4 w-full py-2 rounded-full border border-sky/30 text-sky-600 text-sm font-medium hover:bg-sky-50 transition-colors"
                  >
                    {isOpen ? 'Hide details' : 'View'}
                  </button>

                  {isOpen && (
                    <div className="mt-4 space-y-2 border-t border-himilo-950/5 pt-4">
                      {item.lots.map((lot, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="font-mono text-xs bg-himilo-950/[0.05] px-2 py-1 rounded-full">{lot.lotNumber}</span>
                          <span className="normal-case text-himilo-950/60">{lot.stockLocationName}</span>
                          <span className="font-mono font-medium">{lot.quantity.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </DashboardLayout>
  )
}
