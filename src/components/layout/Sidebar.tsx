import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from './nav-items'
import { WalletIcon, SunIcon, MoonIcon } from '../ui/icons'
import { useTheme } from '../../hooks/useTheme'

export function Sidebar() {
  const { theme, toggleTheme } = useTheme()

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 md:flex dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
          <WalletIcon className="h-5 w-5" />
        </span>
        <span className="text-lg font-semibold text-slate-900 dark:text-white">Expense Tracker</span>
      </div>

      <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Main navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={toggleTheme}
        className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
      >
        <span className="flex items-center gap-3">
          {theme === 'light' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
          {theme === 'light' ? 'Light theme' : 'Dark theme'}
        </span>
        <span
          className="relative inline-flex h-5 w-9 items-center rounded-full bg-slate-300 transition-colors dark:bg-indigo-600"
          aria-hidden="true"
        >
          <span
            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
              theme === 'dark' ? 'translate-x-[18px]' : 'translate-x-1'
            }`}
          />
        </span>
      </button>
    </aside>
  )
}
