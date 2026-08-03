import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import DateRangeFilter from '../../components/DateRangeFilter'
import Modal from '../../components/Modal'
import { MdDeleteOutline, MdEdit } from 'react-icons/md'
import { receiverManagerApi } from '../../api/receiverManagerApi'
import { listBranches } from '../../api/branchesApi'
import { listCustomers } from '../../api/customersApi'
import { apiErrorMessage } from '../../api/client'

export default function Transactions() {
  const [tab, setTab] = useState('payments')
  const [customer, setCustomer] = useState('')
  const [branch, setBranch] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [payments, setPayments] = useState([])
  const [debts, setDebts] = useState([])
  const [branches, setBranches] = useState([])
  const [editCustomers, setEditCustomers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [editingRow, setEditingRow] = useState(null)
  const [modalError, setModalError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadData() {
    setLoading(true)
    setError('')
    try {
      const [paymentRows, debtRows] = await Promise.all([
        receiverManagerApi.paymentHistory(from || undefined, to || undefined),
        receiverManagerApi.debtHistory(from || undefined, to || undefined),
      ])
      setPayments(paymentRows)
      setDebts(debtRows)
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load transaction history.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    listBranches().then(setBranches).catch(() => {})
  }, [])

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to])

  const paymentColumns = [
    { key: 'date', label: 'Date' },
    { key: 'customer', label: 'Customer', render: (r) => r.customer.name },
    { key: 'branch', label: 'Branch', render: (r) => r.customer.branch?.name || '—' },
    { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-medium text-sky-600">${Number(r.amount).toLocaleString()}</span> },
  ]

  const debtColumns = [
    { key: 'date', label: 'Date' },
    { key: 'customer', label: 'Customer', render: (r) => r.customer.name },
    { key: 'branch', label: 'Branch', render: (r) => r.customer.branch?.name || '—' },
    { key: 'note', label: 'Note', render: (r) => r.note || '—' },
    { key: 'amount', label: 'Amount', render: (r) => <span className="font-mono font-medium text-himilo-500">${Number(r.amount).toLocaleString()}</span> },
  ]

  const baseRows = tab === 'payments' ? payments : debts
  const columns = tab === 'payments' ? paymentColumns : debtColumns

  const rows = baseRows.filter((r) => {
    if (customer && !r.customer.name.toLowerCase().includes(customer.toLowerCase())) return false
    if (branch && r.customer.branch?.name !== branch) return false
    return true
  })

  const totalsRow = {
    date: 'Grand Total',
    customer: '',
    branch: '',
    note: '',
    amount: `$${rows.reduce((s, r) => s + Number(r.amount), 0).toLocaleString()}`,
  }

  async function handleDelete(row) {
    if (!window.confirm('Delete this record? This cannot be undone.')) return
    try {
      if (tab === 'payments') {
        await receiverManagerApi.deletePayment(row.id)
      } else {
        await receiverManagerApi.deleteDebt(row.id)
      }
      await loadData()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the record.'))
    }
  }

  function startEdit(row) {
    setModalError('')
    const branchId = row.customer.branch?.id ? String(row.customer.branch.id) : ''
    if (tab === 'payments') {
      setEditingRow({ id: row.id, date: row.date, amount: row.amount, method: row.method || 'Cash', customerName: row.customer.name, branchId })
    } else {
      setEditingRow({ id: row.id, date: row.date, amount: row.amount, note: row.note || '', customerName: row.customer.name, branchId })
    }
    if (branchId) listCustomers(branchId).then(setEditCustomers).catch(() => setEditCustomers([]))
  }

  function handleEditBranchChange(branchId) {
    setEditingRow({ ...editingRow, branchId })
    setEditCustomers([])
    if (branchId) listCustomers(branchId).then(setEditCustomers).catch(() => {})
  }

  async function handleSaveEdit(e) {
    e.preventDefault()
    setSaving(true)
    setModalError('')
    try {
      if (tab === 'payments') {
        await receiverManagerApi.updatePayment(editingRow.id, {
          date: editingRow.date,
          amount: Number(editingRow.amount),
          method: editingRow.method,
          customerName: editingRow.customerName,
          branchId: Number(editingRow.branchId),
        })
      } else {
        await receiverManagerApi.updateDebt(editingRow.id, {
          date: editingRow.date,
          amount: Number(editingRow.amount),
          note: editingRow.note || null,
          customerName: editingRow.customerName,
          branchId: Number(editingRow.branchId),
        })
      }
      setEditingRow(null)
      await loadData()
    } catch (err) {
      setModalError(apiErrorMessage(err, 'Could not save the changes.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardLayout role="receiver-manager" title="Transaction History" subtitle="Debts added and payments received">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-himilo-950/[0.05] rounded-full p-1">
          {[
            { key: 'payments', label: `Payments Received (${payments.length})` },
            { key: 'debts', label: `Debts Added (${debts.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                tab === t.key ? 'bg-white shadow-card text-himilo-950' : 'text-himilo-950/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <DateRangeFilter from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      </div>

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading transaction history…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={rows}
          totalsRow={totalsRow}
          filterSlot={
            <>
              <input
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
                placeholder="Filter by customer"
                className="px-4 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
              <select
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="px-3 py-2 rounded-full border border-himilo-950/15 bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              >
                <option value="">All branches</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </>
          }
          actions={(row) => (
            <div className="flex items-center gap-2 text-himilo-950/50">
              <button className="hover:text-sky-600" aria-label="Edit" onClick={() => startEdit(row)}>
                <MdEdit size={17} />
              </button>
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}

      <Modal open={!!editingRow} onClose={() => setEditingRow(null)} title={tab === 'payments' ? 'Edit payment' : 'Edit debt'}>
        {editingRow && (
          <form onSubmit={handleSaveEdit} className="space-y-4">
            {modalError && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{modalError}</div>}

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Date</label>
              <input
                type="date"
                required
                value={editingRow.date}
                onChange={(e) => setEditingRow({ ...editingRow, date: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Branch</label>
              <select
                required
                value={editingRow.branchId}
                onChange={(e) => handleEditBranchChange(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              >
                <option value="">Select branch</option>
                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Customer</label>
              <input
                required
                list="edit-transaction-customer-options"
                value={editingRow.customerName}
                onChange={(e) => setEditingRow({ ...editingRow, customerName: e.target.value })}
                placeholder="Search or type a new name"
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
              <datalist id="edit-transaction-customer-options">
                {editCustomers.map((c) => <option key={c.id} value={c.name} />)}
              </datalist>
            </div>

            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Amount</label>
              <input
                type="number"
                min="0"
                required
                value={editingRow.amount}
                onChange={(e) => setEditingRow({ ...editingRow, amount: e.target.value })}
                className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>

            {tab === 'payments' ? (
              <div>
                <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Method</label>
                <select
                  value={editingRow.method}
                  onChange={(e) => setEditingRow({ ...editingRow, method: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                >
                  <option>Cash</option>
                  <option>Mobile Money</option>
                  <option>Bank Transfer</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Note</label>
                <input
                  value={editingRow.note}
                  onChange={(e) => setEditingRow({ ...editingRow, note: e.target.value })}
                  placeholder="Optional"
                  className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        )}
      </Modal>
    </DashboardLayout>
  )
}
