import { Link } from 'react-router-dom'
import { Button } from '../components/ui/Button'

export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-center">
      <p className="text-5xl font-semibold text-slate-900 dark:text-white">404</p>
      <p className="text-slate-500 dark:text-slate-400">This page doesn&apos;t exist.</p>
      <Link to="/" className="mt-2">
        <Button>Back to dashboard</Button>
      </Link>
    </div>
  )
}
