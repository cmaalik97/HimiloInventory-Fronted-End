import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { MdInventory2, MdOutlineAddBox, MdOutlineOutbox, MdHistory } from 'react-icons/md'
import { stockerApi } from '../../api/stockerApi'
import { apiErrorMessage } from '../../api/client'

export default function StockerDashboard() {
  const [stats, setStats] = useState(null)
  const [recentlyCreated, setRecentlyCreated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([stockerApi.dashboard(), stockerApi.createdHistory()])
      .then(([dashboardStats, created]) => {
        setStats(dashboardStats)
        setRecentlyCreated(created.slice(-5).reverse())
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout role="stocker" title="Stocker Dashboard" subtitle="Warehouse stock at a glance">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      {loading || !stats ? (
        <p className="text-sm text-himilo-950/50">Loading dashboard…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard label="Total Yard" value={stats.totalYard.toLocaleString()} icon={MdInventory2} tone="dark" />
            <StatCard label="Total Items" value={stats.totalItems} icon={MdOutlineAddBox} tone="sky" />
            <StatCard label="Stock Out This Week" value={stats.stockOutThisWeek} icon={MdOutlineOutbox} tone="red" />
            <StatCard label="Total Stock Out (All Time)" value={stats.stockOutAllTime} icon={MdHistory} tone="sky" />
          </div>

          <div className="bg-white rounded-card shadow-card p-5 md:p-6">
            <h2 className="font-display text-base mb-4">Recently created</h2>
            <div className="space-y-3">
              {recentlyCreated.length === 0 && (
                <p className="text-sm text-himilo-950/40 normal-case">Nothing created yet.</p>
              )}
              {recentlyCreated.map((row) => (
                <div key={row.id} className="flex items-center justify-between text-sm border-b border-himilo-950/5 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{row.item.name}</p>
                    <p className="normal-case text-xs text-himilo-950/45">{row.date} · {row.stockLocation.name}</p>
                  </div>
                  <span className="font-mono text-xs bg-himilo-950/[0.05] px-2.5 py-1 rounded-full shrink-0 ml-2">{row.lotNumber}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
