import { cn } from '@/lib/utils'
import type { Status } from '@/lib/types'

const styles: Record<Status, string> = {
  'Not Started': 'bg-slate-100 text-slate-700 border-slate-200',
  'In Progress': 'bg-blue-50  text-blue-700  border-blue-200',
  'On Hold':     'bg-amber-50 text-amber-700 border-amber-200',
  'Complete':    'bg-green-50 text-green-700 border-green-200',
  'Cancelled':   'bg-red-50   text-red-600   border-red-200',
}

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        styles[status],
        className
      )}
    >
      {status}
    </span>
  )
}
