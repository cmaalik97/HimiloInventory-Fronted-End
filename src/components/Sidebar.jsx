import { NavLink, useNavigate } from 'react-router-dom'
import { MdLogout, MdClose } from 'react-icons/md'
import { roleNav } from '../routes/roleNav'
import { useAuth } from '../context/AuthContext'

export default function Sidebar({ role, open, onClose }) {
  const nav = roleNav[role]
  const { logout } = useAuth()
  const navigate = useNavigate()
  if (!nav) return null

  function handleLogout() {
    logout()
    navigate('/signin')
  }

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={`w-64 shrink-0 h-screen fixed md:sticky top-0 z-50 bg-himilo-950 text-white/90 flex flex-col
          transition-transform duration-200
          ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="px-6 py-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <p className="font-display text-xl leading-none text-white">Himilo</p>
            <p className="font-display text-sm leading-none text-sky-400 mt-1">WareHouse</p>
          </div>
          <button onClick={onClose} className="md:hidden text-white/60" aria-label="Close menu">
            <MdClose size={22} />
          </button>
        </div>

        <div className="px-6 pt-5 pb-2">
          <p className="text-[11px] uppercase tracking-[0.18em] text-white/40">{nav.title} panel</p>
        </div>

        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {nav.items.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={label}
              to={`${nav.base}${to ? '/' + to : ''}`}
              end={to === ''}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-sky text-white shadow-card'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 pb-5 pt-3 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <MdLogout size={18} />
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}
