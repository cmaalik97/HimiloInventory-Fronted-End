export default function StatCard({ label, value, icon: Icon, tone = 'sky', delta, highlight = false }) {
  const tones = {
    sky: 'bg-sky-50 text-sky-600',
    red: 'bg-himilo-500/10 text-himilo-500',
    dark: 'bg-himilo-950/[0.06] text-himilo-950',
  }

  return (
    <div
      className={`bg-white rounded-card shadow-card p-5 flex items-start justify-between ${
        highlight ? 'ring-2 ring-himilo-500/60' : ''
      }`}
    >
      <div>
        <p className="text-xs uppercase tracking-wide text-himilo-950/45 font-medium">{label}</p>
        <p className={`text-2xl font-display mt-2 ${highlight ? 'text-himilo-500' : 'text-himilo-950'}`}>{value}</p>
        {delta && (
          <p className={`text-xs mt-1 font-medium ${delta.startsWith('-') ? 'text-himilo-500' : 'text-sky-600'}`}>
            {delta}
          </p>
        )}
      </div>
      {Icon && (
        <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${tones[tone]}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  )
}
