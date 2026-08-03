import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import {
  MdWarehouse,
  MdOutlineOutbox,
  MdPointOfSale,
  MdInventory2,
  MdAccountBalanceWallet,
  MdPayments,
} from 'react-icons/md'
import { managerApi } from '../../api/managerApi'
import { apiErrorMessage } from '../../api/client'

export default function ManagerDashboard() {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    managerApi.dashboard()
      .then(setSummary)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  return (
    <DashboardLayout role="manager" title="Manager Dashboard" subtitle="Company-wide overview">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      {loading || !summary ? (
        <p className="text-sm text-himilo-950/50">Loading dashboard…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard label="Total Warehouse Yard" value={summary.totalWarehouseYard.toLocaleString()} icon={MdWarehouse} tone="dark" />
            <StatCard label="Total Yard Issued" value={summary.totalYardIssued.toLocaleString()} icon={MdOutlineOutbox} tone="sky" />
            <StatCard label="Total Yard Sold" value={summary.totalYardSold.toLocaleString()} icon={MdPointOfSale} tone="red" />
            <StatCard label="Total Yard Remaining (All Branches)" value={summary.totalYardRemainingAllBranches.toLocaleString()} icon={MdInventory2} tone="dark" />
            <StatCard label="Total Outstanding Debts" value={`$${Number(summary.totalOutstandingDebt).toLocaleString()}`} icon={MdAccountBalanceWallet} tone="red" />
            <StatCard label="Total Debt Collected" value={`$${Number(summary.totalDebtCollected).toLocaleString()}`} icon={MdPayments} tone="sky" />
          </div>

          <div className="bg-white rounded-card shadow-card p-5 md:p-6">
            <h2 className="font-display text-base mb-4">Most sold items this week</h2>
            <div className="space-y-3">
              {summary.mostSoldThisWeek.length === 0 && (
                <p className="text-sm text-himilo-950/40 normal-case">No sales recorded this week yet.</p>
              )}
              {summary.mostSoldThisWeek.map((row, i) => (
                <div key={i} className="flex items-center justify-between text-sm border-b border-himilo-950/5 pb-3 last:border-0 last:pb-0">
                  <p className="font-medium">{row.item}</p>
                  <span className="font-mono text-sm">Yard Sold: {row.yardSold.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
