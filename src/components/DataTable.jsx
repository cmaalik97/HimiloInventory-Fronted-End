import { useMemo, useState } from 'react'
import { MdSearch, MdChevronLeft, MdChevronRight, MdUnfoldMore } from 'react-icons/md'

/**
 * Generic data table with client-side search, sort, and pagination.
 * columns: [{ key, label, render? }]
 * rows: array of objects
 * actions: optional (row) => ReactNode, rendered in a trailing "Actions" column
 */
export default function DataTable({ columns, rows, pageSize = 8, actions, filterSlot, totalsRow, defaultSortKey = 'date', defaultSortDir = 'asc' }) {
  const [query, setQuery] = useState('')
  const [sortKey, setSortKey] = useState(columns.some((c) => c.key === defaultSortKey) ? defaultSortKey : null)
  const [sortDir, setSortDir] = useState(defaultSortDir)
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    if (!query) return rows
    const q = query.toLowerCase()
    return rows.filter((row) =>
      columns.some((col) => String(row[col.key] ?? '').toLowerCase().includes(q)),
    )
  }, [rows, query, columns])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (av === bv) return 0
      const result = av > bv ? 1 : -1
      return sortDir === 'asc' ? result : -result
    })
    return copy
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const pageRows = sorted.slice((page - 1) * pageSize, page * pageSize)

  function toggleSort(key) {
    if (sortKey !== key) {
      setSortKey(key)
      setSortDir('asc')
    } else {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
    }
  }

  return (
    <div className="bg-white rounded-card shadow-card overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 p-4 border-b border-himilo-950/5">
        <div className="flex items-center gap-2 bg-himilo-950/[0.04] rounded-full px-4 py-2 w-full sm:w-auto sm:max-w-xs">
          <MdSearch className="text-himilo-950/40" size={18} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder="Search..."
            className="bg-transparent outline-none text-sm w-full placeholder:text-himilo-950/40"
          />
        </div>
        {filterSlot}
        <p className="text-xs text-himilo-950/45 font-medium ml-auto">
          Total: <span className="text-himilo-950">{sorted.length}</span>
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-himilo-950/45 text-xs uppercase tracking-wide">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-5 py-3 font-medium select-none cursor-pointer whitespace-nowrap"
                  onClick={() => toggleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.label}
                    <MdUnfoldMore size={13} className="opacity-50" />
                  </span>
                </th>
              ))}
              {actions && <th className="px-5 py-3 font-medium">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 && (
              <tr>
                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-5 py-10 text-center text-himilo-950/40">
                  No records match your search.
                </td>
              </tr>
            )}
            {pageRows.map((row, i) => (
              <tr key={row.id ?? i} className="border-t border-himilo-950/5 hover:bg-himilo-950/[0.02]">
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3 whitespace-nowrap">
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                {actions && <td className="px-5 py-3 whitespace-nowrap">{actions(row)}</td>}
              </tr>
            ))}
          </tbody>
          {totalsRow && (
            <tfoot>
              <tr className="border-t-2 border-himilo-950/10 bg-himilo-950/[0.02] font-semibold">
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-3 whitespace-nowrap font-mono">
                    {totalsRow[col.key] ?? ''}
                  </td>
                ))}
                {actions && <td className="px-5 py-3" />}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div className="flex items-center justify-between px-5 py-3 border-t border-himilo-950/5">
        <p className="text-xs text-himilo-950/45">
          Page {page} of {totalPages}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="w-8 h-8 rounded-full flex items-center justify-center text-himilo-950/60 hover:bg-himilo-950/[0.06] disabled:opacity-30"
          >
            <MdChevronLeft size={18} />
          </button>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="w-8 h-8 rounded-full flex items-center justify-center text-himilo-950/60 hover:bg-himilo-950/[0.06] disabled:opacity-30"
          >
            <MdChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
