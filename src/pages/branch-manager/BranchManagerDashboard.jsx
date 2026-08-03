import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { MdInventory2, MdOutlineAddBox, MdAccountBalanceWallet, MdWarehouse } from 'react-icons/md'
import { branchManagerApi } from '../../api/branchManagerApi'
import { useAuth } from '../../context/AuthContext'
import { apiErrorMessage } from '../../api/client'

const WAREHOUSE_ALERT_THRESHOLD = 300000

export default function BranchManagerDashboard() {
  const { user } = useAuth()
  const [inventory, setInventory] = useState([])
  const [recentSales, setRecentSales] = useState([])
  const [outstandingDebt, setOutstandingDebt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([branchManagerApi.inventory(), branchManagerApi.salesHistory(), branchManagerApi.debtSummary()])
      .then(([inv, sales, debt]) => {
        setInventory(inv)
        setRecentSales(sales.slice(-5).reverse())
        setOutstandingDebt(Number(debt.outstandingDebt))
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  const totalYardInBranch = inventory.reduce((s, i) => s + i.branchYard, 0)
  const totalItemsInBranch = inventory.filter((i) => i.branchYard > 0).length
  const totalWarehouseYard = inventory.reduce((s, i) => s + i.warehouseYard, 0)
  const warehouseOverThreshold = totalWarehouseYard > WAREHOUSE_ALERT_THRESHOLD

  return (
    <DashboardLayout role="branch-manager" title="Branch Manager Dashboard" subtitle={user?.branchName || ''}>
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading dashboard…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard label="Total Yard in Branch" value={totalYardInBranch.toLocaleString()} icon={MdInventory2} tone="dark" />
            <StatCard label="Total Items in Branch" value={totalItemsInBranch} icon={MdOutlineAddBox} tone="sky" />
            {/* Debt scoped to this branch's own customers */}
            <StatCard label="Outstanding Debts" value={`$${outstandingDebt.toLocaleString()}`} icon={MdAccountBalanceWallet} tone="red" />
            <StatCard
              label="Total Warehouse Yard"
              value={totalWarehouseYard.toLocaleString()}
              icon={MdWarehouse}
              tone="red"
              highlight={warehouseOverThreshold}
              delta={warehouseOverThreshold ? 'Above 300,000 — pull more stock' : undefined}
            />
          </div>

          <div className="bg-white rounded-card shadow-card p-5 md:p-6">
            <h2 className="font-display text-base mb-4">Recent sales</h2>
            <div className="space-y-3">
              {recentSales.length === 0 && <p className="text-sm text-himilo-950/40 normal-case">No sales yet.</p>}
              {recentSales.map((row) => (
                <div key={row.id} className="flex items-center justify-between text-sm border-b border-himilo-950/5 pb-3 last:border-0 last:pb-0">
                  <p className="font-medium">{row.item.name}</p>
                  <span className="font-mono text-sm">Yard Sold: {row.quantity.toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
