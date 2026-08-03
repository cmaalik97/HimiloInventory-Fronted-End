import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import StatCard from '../../components/StatCard'
import { MdAccountBalanceWallet, MdStorefront } from 'react-icons/md'
import { receiverManagerApi } from '../../api/receiverManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function ReceiverManagerDashboard() {
  const [debtSummary, setDebtSummary] = useState(null)
  const [recentPayments, setRecentPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([receiverManagerApi.dashboard(), receiverManagerApi.paymentHistory()])
      .then(([summary, payments]) => {
        setDebtSummary(summary)
        setRecentPayments(payments.slice(-5).reverse())
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load the dashboard.')))
      .finally(() => setLoading(false))
  }, [])

  const branchEntries = debtSummary ? Object.entries(debtSummary.byBranch || {}) : []
  const [branch1, branch2, ...rest] = branchEntries
  const remainingDebt = rest.reduce((s, [, amount]) => s + Number(amount), 0)

  return (
    <DashboardLayout role="receiver-manager" title="Receipt Manager Dashboard" subtitle="Outstanding debts overview">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      {loading || !debtSummary ? (
        <p className="text-sm text-himilo-950/50">Loading dashboard…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-5">
            <StatCard
              label="Total Company Outstanding Debt"
              value={`$${Number(debtSummary.totalCompanyDebt).toLocaleString()}`}
              icon={MdAccountBalanceWallet}
              tone="red"
            />
            {branch1 && <StatCard label={`${branch1[0]} Debt`} value={`$${Number(branch1[1]).toLocaleString()}`} icon={MdStorefront} tone="dark" />}
            {branch2 && <StatCard label={`${branch2[0]} Debt`} value={`$${Number(branch2[1]).toLocaleString()}`} icon={MdStorefront} tone="dark" />}
            <StatCard label="Remaining Branch Debts" value={`$${remainingDebt.toLocaleString()}`} icon={MdAccountBalanceWallet} tone="sky" />
          </div>

          <div className="bg-white rounded-card shadow-card p-5 md:p-6">
            <h2 className="font-display text-base mb-4">Recent transactions</h2>
            <div className="space-y-3">
              {recentPayments.length === 0 && <p className="text-sm text-himilo-950/40 normal-case">No payments recorded yet.</p>}
              {recentPayments.map((t) => (
                <div key={t.id} className="flex items-center justify-between text-sm border-b border-himilo-950/5 pb-3 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium">{t.customer.name}</p>
                    <p className="normal-case text-xs text-himilo-950/45">{t.date} · Payment</p>
                  </div>
                  <span className="font-mono font-medium text-sky-600">${Number(t.amount).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
