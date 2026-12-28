import { useEffect, useState, type ReactNode } from 'react'
import { ThemeContext } from './theme-context'
import { readFromStorage, writeToStorage } from '../lib/storage'
import type { Theme } from '../types'

const THEME_STORAGE_KEY = 'expense-tracker:theme'

function getInitialTheme(): Theme {
  const stored = readFromStorage<Theme | null>(THEME_STORAGE_KEY, null)
  if (stored === 'light' || stored === 'dark') return stored
  if (window.matchMedia?.('(prefers-color-scheme: dark)')?.matches) return 'dark'
  return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
    writeToStorage(THEME_STORAGE_KEY, theme)
  }, [theme])

  function toggleTheme() {
    setTheme((current) => (current === 'light' ? 'dark' : 'light'))
  }

  return <ThemeContext value={{ theme, toggleTheme }}>{children}</ThemeContext>
}
