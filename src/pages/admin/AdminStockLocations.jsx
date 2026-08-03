import { useEffect, useState } from 'react'
import DashboardLayout from '../../components/DashboardLayout'
import DataTable from '../../components/DataTable'
import { MdDeleteOutline, MdAddBox, MdClose } from 'react-icons/md'
import { adminApi } from '../../api/adminApi'
import { apiErrorMessage } from '../../api/client'

export default function AdminStockLocations() {
  const [stockLocations, setStockLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadStockLocations() {
    setLoading(true)
    setError('')
    try {
      setStockLocations(await adminApi.listStockLocations())
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not load stock locations.'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStockLocations()
  }, [])

  async function handleCreate(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      await adminApi.createStockLocation({ name })
      setName('')
      setShowForm(false)
      await loadStockLocations()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not create the stock location.'))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this stock location? This cannot be undone.')) return
    try {
      await adminApi.deleteStockLocation(id)
      await loadStockLocations()
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not delete the stock location.'))
    }
  }

  const columns = [{ key: 'name', label: 'Stock Location' }]

  return (
    <DashboardLayout role="admin" title="Stock Locations" subtitle="Where warehouse stock physically sits">
      {error && (
        <div className="px-4 py-2.5 rounded-lg bg-himilo-500/10 text-himilo-500 text-sm">{error}</div>
      )}

      <div className="flex justify-end">
        <button
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-himilo-500 text-white text-sm font-medium hover:bg-himilo-600 transition-colors"
        >
          {showForm ? <MdClose size={18} /> : <MdAddBox size={18} />}
          {showForm ? 'Cancel' : 'Add stock location'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-card shadow-card p-5 md:p-6 flex flex-wrap gap-4 max-w-xl">
          <input
            required
            placeholder="e.g. Stock Telex, Yard B"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="flex-1 min-w-[200px] px-4 py-2.5 rounded-lg border border-himilo-950/15 text-sm outline-none focus-visible:ring-2 focus-visible:ring-sky"
          />
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-sky text-white text-sm font-medium hover:bg-sky-600 transition-colors disabled:opacity-60"
          >
            {saving ? 'Creating…' : 'Create'}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-himilo-950/50">Loading stock locations…</p>
      ) : (
        <DataTable
          columns={columns}
          rows={stockLocations}
          actions={(row) => (
            <div className="flex items-center gap-2 text-himilo-950/50">
              <button className="hover:text-himilo-500" aria-label="Delete" onClick={() => handleDelete(row.id)}>
                <MdDeleteOutline size={17} />
              </button>
            </div>
          )}
        />
      )}
    </DashboardLayout>
  )
}
