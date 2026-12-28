import { useLocation } from 'react-router-dom'
import { NAV_ITEMS } from './nav-items'
import { SunIcon, MoonIcon, WalletIcon } from '../ui/icons'
import { useTheme } from '../../hooks/useTheme'

export function Header() {
  const location = useLocation()
  const { theme, toggleTheme } = useTheme()
  const activeItem = NAV_ITEMS.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  )

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur sm:px-6 md:px-8 dark:border-slate-800 dark:bg-slate-950/90">
      <div className="flex items-center gap-2 md:hidden">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
          <WalletIcon className="h-4.5 w-4.5" />
        </span>
      </div>
      <h1 className="text-lg font-semibold text-slate-900 md:text-xl dark:text-white">
        {activeItem?.label ?? 'Expense Tracker'}
      </h1>
      <button
        type="button"
        onClick={toggleTheme}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition-colors hover:bg-slate-100 md:hidden dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      >
        {theme === 'light' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
      </button>
    </header>
  )
}
