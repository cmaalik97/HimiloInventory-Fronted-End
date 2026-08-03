import { Fragment, useEffect, useMemo, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { MdKeyboardArrowDown, MdKeyboardArrowUp } from 'react-icons/md'
import { receiverManagerApi } from '../../api/receiverManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function Customers() {
  const [ledger, setLedger] = useState([])
  const [debts, setDebts] = useState([])
  const [payments, setPayments] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [nameFilter, setNameFilter] = useState('')
  const [branchFilter, setBranchFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([receiverManagerApi.customers(), receiverManagerApi.debtHistory(), receiverManagerApi.paymentHistory()])
      .then(([ledgerRows, debtRows, paymentRows]) => {
        setLedger(ledgerRows)
        setDebts(debtRows)
        setPayments(paymentRows)
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load customers.')))
      .finally(() => setLoading(false))
  }, [])

  const branchNames = useMemo(() => [...new Set(ledger.map((c) => c.branch))], [ledger])

  const filteredLedger = ledger.filter((c) => {
    if (nameFilter && !c.customerName.toLowerCase().includes(nameFilter.toLowerCase())) return false
    if (branchFilter && c.branch !== branchFilter) return false
    return true
  })

  const grandTotalOutstanding = filteredLedger.reduce((s, c) => s + Number(c.outstanding), 0)

  function ledgerFor(customerId) {
    const debtRows = debts
      .filter((d) => d.customer.id === customerId)
      .map((d) => ({ date: d.date, type: 'Debt', note: d.note || '—', amount: Number(d.amount) }))
    const paymentRows = payments
      .filter((p) => p.customer.id === customerId)
      .map((p) => ({ date: p.date, type: 'Payment', note: '—', amount: -Number(p.amount) }))

    return [...debtRows, ...paymentRows].sort((a, b) => a.date.localeCompare(b.date))
  }

  return (
    <DashboardLayout role="receiver-manager" title="Customers" subtitle="Debt owed by each customer">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}

      <div className="flex flex-wrap items-center gap-3">
        <input
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
          placeholder="Filter by customer name"
          className="px-4 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky w-full sm:w-auto"
        />
        <select
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          className="px-3 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
        >
          <option value="">All branches</option>
          {branchNames.map((name) => <option key={name} value={name}>{name}</option>)}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading customers…</p>
      ) : (
        <div className="bg-white rounded-card shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-himilo-950/45 text-xs uppercase tracking-wide">
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Customer</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Branch</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Total Debt</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Total Paid</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Outstanding</th>
                  <th className="px-5 py-3 font-medium whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredLedger.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-5 py-8 text-center text-himilo-950/40 normal-case text-sm">
                      No customers match your filters.
                    </td>
                  </tr>
                )}
                {filteredLedger.map((c) => {
                  const isOpen = expanded === c.customerId
                  const history = ledgerFor(c.customerId)
                  let running = 0

                  return (
                    <Fragment key={c.customerId}>
                      <tr className="border-t border-himilo-950/5">
                        <td className="px-5 py-3 whitespace-nowrap font-medium">{c.customerName}</td>
                        <td className="px-5 py-3 whitespace-nowrap normal-case text-himilo-950/60">{c.branch}</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono">${Number(c.totalDebt).toLocaleString()}</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono text-sky-600">${Number(c.totalPaid).toLocaleString()}</td>
                        <td className="px-5 py-3 whitespace-nowrap font-mono font-semibold text-himilo-500">
                          ${Number(c.outstanding).toLocaleString()}
                        </td>
                        <td className="px-5 py-3 whitespace-nowrap">
                          <button
                            onClick={() => setExpanded(isOpen ? null : c.customerId)}
                            className="inline-flex items-center gap-1 text-sky-600 text-sm font-medium hover:text-sky-700"
                          >
                            View
                            {isOpen ? <MdKeyboardArrowUp size={16} /> : <MdKeyboardArrowDown size={16} />}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-himilo-950/[0.02]">
                          <td colSpan={6} className="px-5 py-4">
                            {history.length === 0 ? (
                              <p className="normal-case text-himilo-950/40 text-sm">No debt or payment history yet.</p>
                            ) : (
                              <div className="max-w-lg space-y-2">
                                {history.map((row, i) => {
                                  running += row.amount
                                  return (
                                    <div key={i} className="flex items-center justify-between text-sm">
                                      <span className="normal-case text-himilo-950/50 w-24 shrink-0">{row.date}</span>
                                      <span className={`w-20 shrink-0 font-medium ${row.type === 'Debt' ? 'text-himilo-500' : 'text-sky-600'}`}>
                                        {row.type}
                                      </span>
                                      <span className="normal-case text-himilo-950/50 flex-1 truncate px-2">{row.note}</span>
                                      <span className="font-mono w-24 text-right shrink-0">
                                        {row.amount > 0 ? '+' : '-'}${Math.abs(row.amount).toLocaleString()}
                                      </span>
                                      <span className="font-mono w-24 text-right shrink-0 text-himilo-950/60">
                                        Bal: ${running.toLocaleString()}
                                      </span>
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  )
                })}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-himilo-950/10 bg-himilo-950/[0.02] font-semibold">
                  <td className="px-5 py-3">Grand Total</td>
                  <td className="px-5 py-3" />
                  <td className="px-5 py-3" />
                  <td className="px-5 py-3" />
                  <td className="px-5 py-3 font-mono text-himilo-500">${grandTotalOutstanding.toLocaleString()}</td>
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
