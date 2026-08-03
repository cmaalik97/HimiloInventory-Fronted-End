import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { MdChevronLeft, MdChevronRight } from 'react-icons/md'
import { receiverManagerApi } from '../../api/receiverManagerApi'
import { listBranches } from '../../api/branchesApi'
import { listCustomers } from '../../api/customersApi'
import { apiErrorMessage } from '../../api/client'

const emptyForm = { date: '', customer: '', branchId: '', amount: '', method: 'Cash' }

export default function Payments() {
  const [branches, setBranches] = useState([])
  const [customers, setCustomers] = useState([])
  const [pastPayments, setPastPayments] = useState([])
  const [recordIndex, setRecordIndex] = useState(0)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    listBranches().then(setBranches).catch(() => {})
    receiverManagerApi.paymentHistory().then(setPastPayments).catch(() => {})
  }, [])

  useEffect(() => {
    if (form.branchId) {
      listCustomers(form.branchId).then(setCustomers).catch(() => {})
    } else {
      setCustomers([])
    }
  }, [form.branchId])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)
    try {
      await receiverManagerApi.receivePayment({
        date: form.date,
        customerName: form.customer,
        branchId: Number(form.branchId),
        amount: Number(form.amount),
        method: form.method,
      })
      setSuccess('Payment recorded.')
      setForm(emptyForm)
      receiverManagerApi.paymentHistory().then(setPastPayments).catch(() => {})
      if (form.branchId) listCustomers(form.branchId).then(setCustomers).catch(() => {})
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not record the payment.'))
    } finally {
      setSaving(false)
    }
  }

  function goToRecord(index) {
    const record = pastPayments[index]
    if (!record) return
    setRecordIndex(index)
    setForm({
      date: record.date,
      customer: record.customer.name,
      branchId: record.customer.branch?.id ? String(record.customer.branch.id) : '',
      amount: String(record.amount),
      method: record.method || 'Cash',
    })
  }

  return (
    <DashboardLayout role="receiver-manager" title="Receive Payment" subtitle="Record a customer payment">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}
      {success && <div className="px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm mb-4">{success}</div>}

      <div className="bg-white rounded-card shadow-card p-5 md:p-6 max-w-lg space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => goToRecord(Math.max(0, recordIndex - 1))}
            disabled={pastPayments.length === 0 || recordIndex === 0}
            className="inline-flex items-center gap-1 text-sm font-medium text-himilo-950/50 hover:text-himilo-950 disabled:opacity-30"
          >
            <MdChevronLeft size={18} />
            Previous
          </button>
          <p className="normal-case text-xs text-himilo-950/40">Review past records or add a new one below</p>
          <button
            type="button"
            onClick={() => goToRecord(Math.min(pastPayments.length - 1, recordIndex + 1))}
            disabled={pastPayments.length === 0 || recordIndex === pastPayments.length - 1}
            className="inline-flex items-center gap-1 text-sm font-medium text-himilo-950/50 hover:text-himilo-950 disabled:opacity-30"
          >
            Next
            <MdChevronRight size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Customer</label>
            <input
              required
              list="payment-customer-options"
              value={form.customer}
              onChange={(e) => setForm({ ...form, customer: e.target.value })}
              placeholder="Search or type a new name"
              className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            />
            <datalist id="payment-customer-options">
              {customers.map((c) => <option key={c.id} value={c.name} />)}
            </datalist>
          </div>

          <div>
            <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Branch</label>
            <select
              required
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
            >
              <option value="">Select branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Amount</label>
              <input
                type="number"
                min="0"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="font-mono w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-himilo-950/60 mb-1.5">Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="w-full px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
              >
                <option>Cash</option>
                <option>Mobile Money</option>
                <option>Bank Transfer</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors mt-2 disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Record payment'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  )
}
