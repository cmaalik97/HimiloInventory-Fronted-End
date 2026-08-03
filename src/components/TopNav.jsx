import { Link, useLocation } from 'react-router-dom'
import ThemeToggle from './ThemeToggle'

export default function TopNav() {
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-30 bg-[#faf7f6]/90 dark:bg-himilo-950/90 backdrop-blur border-b border-himilo-950/5 dark:border-white/10">
      <div className="flex items-center justify-between px-5 md:px-16 py-4">
        <Link to="/">
          <p className="font-display text-lg leading-none">Himilo</p>
          <p className="font-display text-xs leading-none text-sky-600 mt-0.5">WareHouse</p>
        </Link>

        <div className="flex items-center gap-2 md:gap-3">
          <ThemeToggle />
          {pathname !== '/signin' && (
            <Link
              to="/signin"
              className="px-4 md:px-5 py-2.5 rounded-full text-sm font-medium border border-himilo-950/15 hover:bg-himilo-950/5 dark:hover:bg-white/5 transition-colors"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
