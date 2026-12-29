interface ProgressBarProps {
  percentage: number
  color: string
  label: string
}

export function ProgressBar({ percentage, color, label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage))

  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div
        className="h-full rounded-full transition-[width]"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  )
}
