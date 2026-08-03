import { MdDownload } from 'react-icons/md'

export default function DownloadButton({ onClick, label = 'Download' }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-himilo-950/15 text-sm font-medium hover:bg-himilo-950/5 transition-colors"
    >
      <MdDownload size={18} />
      {label}
    </button>
  )
}
