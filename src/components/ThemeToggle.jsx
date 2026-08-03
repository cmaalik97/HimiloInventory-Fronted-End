import { MdLightMode, MdDarkMode } from 'react-icons/md'
import { useTheme } from '../context/ThemeContext'

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme()

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className={`w-10 h-10 rounded-full bg-himilo-950/[0.04] flex items-center justify-center text-himilo-950/60 hover:text-himilo-950 transition-colors ${className}`}
    >
      {theme === 'dark' ? <MdLightMode size={19} /> : <MdDarkMode size={19} />}
    </button>
  )
}
