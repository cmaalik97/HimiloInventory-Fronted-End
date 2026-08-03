import { useEffect } from 'react'
import { MdClose } from 'react-icons/md'

export default function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-himilo-950/50 backdrop-blur-sm" onClick={onClose} aria-hidden />

      <div
        role="dialog"
        aria-modal="true"
        className="relative bg-white dark:bg-himilo-900 rounded-t-card sm:rounded-card shadow-card w-full sm:max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between px-5 md:px-6 py-4 border-b border-himilo-950/5 sticky top-0 bg-white dark:bg-himilo-900">
          <p className="font-display text-base">{title}</p>
          <button onClick={onClose} className="text-himilo-950/40 hover:text-himilo-950" aria-label="Close">
            <MdClose size={20} />
          </button>
        </div>

        <div className="p-5 md:p-6">{children}</div>
      </div>
    </div>
  )
}
