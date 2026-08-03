/**
 * Builds a clean, readable .txt report from a title, column definitions, and
 * rows, then triggers a browser download. No backend endpoint needed — this
 * formats whatever the Manager is already looking at on screen.
 */
export function downloadTextReport(filename, title, columns, rows, totalsRow) {
  const widths = columns.map((col) =>
    Math.max(
      col.label.length,
      ...rows.map((r) => String(col.value(r)).length),
      totalsRow ? String(totalsRow[col.key] ?? '').length : 0,
    ),
  )

  function formatRow(cells) {
    return cells.map((cell, i) => String(cell).padEnd(widths[i])).join('  |  ')
  }

  const lines = []
  lines.push(title)
  lines.push(`Generated ${new Date().toLocaleString()}`)
  lines.push('')
  lines.push(formatRow(columns.map((c) => c.label)))
  lines.push(widths.map((w) => '-'.repeat(w)).join('--+--'))
  rows.forEach((r) => lines.push(formatRow(columns.map((c) => c.value(r)))))
  if (totalsRow) {
    lines.push(widths.map((w) => '-'.repeat(w)).join('--+--'))
    lines.push(formatRow(columns.map((c) => totalsRow[c.key] ?? '')))
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
