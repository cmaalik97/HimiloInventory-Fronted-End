import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { MdPeopleAlt, MdStorefront, MdInventory2, MdAccountBalanceWallet } from 'react-icons/md'
import { adminApi } from '../../api/adminApi'
import { managerApi } from '../../api/managerApi'
import { apiErrorMessage } from '../../api/client'

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [performance, setPerformance] = useState([])
  const [itemCount, setItemCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([adminApi.listUsers(), managerApi.branchPerformance(), managerApi.itemReports()])
      .then(([userList, perf, itemReports]) => {
        setUsers(userList)
        setPerformance(perf)
        setItemCount(new Set(itemReports.map((r) => r.item)).size)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  const totalDebt = performance.reduce((s, b) => s + Number(b.outstandingDebt || 0), 0)

  return (
    <DashboardLayout role="admin" title="Admin Dashboard" subtitle="Full access overview">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading dashboard…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard label="Active Users" value={users.length} icon={MdPeopleAlt} tone="sky" />
            <StatCard label="Branches" value={performance.length} icon={MdStorefront} tone="red" />
            <StatCard label="Items Tracked" value={itemCount} icon={MdInventory2} tone="dark" />
            <StatCard label="Outstanding Debt" value={`$${totalDebt.toLocaleString()}`} icon={MdAccountBalanceWallet} tone="sky" />
          </div>

          <div className="bg-white rounded-card shadow-card p-5 md:p-6">
            <h2 className="font-display text-base mb-4">Branch overview</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {performance.map((b) => (
                <div key={b.branchId} className="border border-himilo-950/10 rounded-lg p-4">
                  <p className="font-medium text-sm">{b.branch}</p>
                  <div className="flex justify-between text-xs mt-3 font-mono">
                    <span className="text-sky-600">Received {b.received}</span>
                    <span className="text-himilo-500">Sold {b.sold}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t-2 border-himilo-950/10 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">Total</p>
              <div className="flex gap-6 font-mono text-sm font-semibold">
                <span className="text-sky-600">Received {performance.reduce((s, b) => s + b.received, 0)}</span>
                <span className="text-himilo-500">Sold {performance.reduce((s, b) => s + b.sold, 0)}</span>
                <span>Debt ${totalDebt.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
