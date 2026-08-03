import { MdSearch, MdOutlineNotifications, MdMenu } from 'react-icons/md'
import ThemeToggle from './ThemeToggle'

export default function Topbar({ title, subtitle, userName = 'Guest', userInitial = 'G', onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 md:gap-6 px-4 md:px-8 py-4 md:py-5 bg-white dark:bg-himilo-900 border-b border-himilo-950/5">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="md:hidden w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-himilo-950/60 hover:bg-himilo-950/[0.06]"
          aria-label="Open menu"
        >
          <MdMenu size={22} />
        </button>
        <div className="min-w-0">
          <h1 className="text-lg md:text-2xl text-himilo-950 font-display truncate">{title}</h1>
          {subtitle && (
            <p className="hidden sm:block text-sm text-himilo-950/50 font-body normal-case mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4 shrink-0">
        <div className="hidden lg:flex items-center gap-2 bg-himilo-950/[0.04] rounded-full px-4 py-2 w-64">
          <MdSearch className="text-himilo-950/40" size={18} />
          <input
            placeholder="Search..."
            className="bg-transparent outline-none text-sm w-full placeholder:text-himilo-950/40"
          />
        </div>

        <ThemeToggle className="hidden sm:flex" />

        <button
          aria-label="Notifications"
          className="hidden sm:relative sm:flex w-10 h-10 rounded-full bg-himilo-950/[0.04] items-center justify-center text-himilo-950/60 hover:text-himilo-950 transition-colors"
        >
          <MdOutlineNotifications size={20} />
          <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-sky" />
        </button>

        <div className="flex items-center gap-2.5 pl-2 md:pl-3 md:border-l border-himilo-950/10">
          <div className="w-9 h-9 rounded-full bg-himilo-500 text-white flex items-center justify-center font-display text-sm shrink-0">
            {userInitial}
          </div>
          <span className="text-sm font-medium hidden md:inline">{userName}</span>
        </div>
      </div>
    </header>
  )
}
