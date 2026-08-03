import { useState, useEffect } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import { MdCheckCircleOutline } from 'react-icons/md'
import { branchManagerApi } from '../../api/branchManagerApi'
import { apiErrorMessage } from '../../api/client'

export default function Acceptance() {
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)
  const [acceptingId, setAcceptingId] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function loadPending() {
    setLoading(true)
    branchManagerApi.pendingStockOuts()
      .then(setPending)
      .catch((err) => setError(apiErrorMessage(err, 'Could not load pending shipments.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadPending()
  }, [])

  async function handleAccept(shipment) {
    setError('')
    setSuccess('')
    setAcceptingId(shipment.stockOutEntryId)
    try {
      await branchManagerApi.recordAcceptance({ stockOutEntryId: shipment.stockOutEntryId })
      setSuccess(`Accepted ${shipment.remaining.toLocaleString()} of ${shipment.item} (Lot ${shipment.lotNumber}).`)
      loadPending()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not accept this shipment.'))
    } finally {
      setAcceptingId(null)
    }
  }

  return (
    <DashboardLayout role="branch-manager" title="Acceptance" subtitle="Confirm stock received from the warehouse">
      {error && <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm mb-4">{error}</div>}
      {success && <div className="px-4 py-2.5 rounded-lg bg-sky-50 text-sky-600 text-sm mb-4">{success}</div>}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading pending shipments…</p>
      ) : pending.length === 0 ? (
        <div className="bg-white rounded-card shadow-card p-6 max-w-lg">
          <p className="text-sm text-himilo-950/50 normal-case">
            Nothing waiting to be accepted right now — the warehouse hasn't stocked out anything to this branch
            that you haven't already confirmed.
          </p>
        </div>
      ) : (
        <div className="space-y-3 max-w-2xl">
          {pending.map((p) => (
            <div key={p.stockOutEntryId} className="bg-white rounded-card shadow-card p-5 flex items-center justify-between gap-4 flex-wrap">
              <div className="grid sm:grid-cols-4 gap-4 flex-1 min-w-[240px]">
                <div>
                  <p className="text-xs text-himilo-950/45 uppercase tracking-wide">Item</p>
                  <p className="text-sm font-medium mt-1">{p.item}</p>
                </div>
                <div>
                  <p className="text-xs text-himilo-950/45 uppercase tracking-wide">Date</p>
                  <p className="text-sm font-medium mt-1">{p.date}</p>
                </div>
                <div>
                  <p className="text-xs text-himilo-950/45 uppercase tracking-wide">Lot</p>
                  <p className="text-sm font-mono font-medium mt-1">{p.lotNumber}</p>
                </div>
                <div>
                  <p className="text-xs text-himilo-950/45 uppercase tracking-wide">Quantity</p>
                  <p className="text-sm font-mono font-semibold mt-1">{p.remaining.toLocaleString()}</p>
                </div>
              </div>

              <button
                onClick={() => handleAccept(p)}
                disabled={acceptingId === p.stockOutEntryId}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60 shrink-0"
              >
                <MdCheckCircleOutline size={18} />
                {acceptingId === p.stockOutEntryId ? 'Accepting…' : 'Accept'}
              </button>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
