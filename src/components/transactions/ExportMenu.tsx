import { useEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button'
import { ChevronDownIcon, DownloadIcon } from '../ui/icons'

interface ExportMenuProps {
  totalCount: number
  filteredCount: number
  onExportAll: () => void
  onExportFiltered: () => void
}

export function ExportMenu({ totalCount, filteredCount, onExportAll, onExportFiltered }: ExportMenuProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  function handleExportAll() {
    onExportAll()
    setOpen(false)
  }

  function handleExportFiltered() {
    onExportFiltered()
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <Button
        type="button"
        variant="secondary"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <DownloadIcon className="h-4 w-4" />
        Export CSV
        <ChevronDownIcon className="h-4 w-4" />
      </Button>

      {open && (
        <div
          role="menu"
          className="absolute left-0 sm:left-auto sm:right-0 z-20 mt-2 w-60 rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-800"
        >
          <button
            type="button"
            role="menuitem"
            disabled={totalCount === 0}
            onClick={handleExportAll}
            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>Export all transactions</span>
            <span className="text-xs text-slate-400">{totalCount}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={filteredCount === 0}
            onClick={handleExportFiltered}
            className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span>Export filtered results</span>
            <span className="text-xs text-slate-400">{filteredCount}</span>
          </button>
        </div>
      )}
    </div>
  )
}
