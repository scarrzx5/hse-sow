import { cn } from '@/lib/utils'
import type { Importance } from '@/lib/types'

const styles: Record<Importance, string> = {
  'Low':      'bg-slate-100  text-slate-600  border-slate-200',
  'Medium':   'bg-yellow-50  text-yellow-700 border-yellow-200',
  'High':     'bg-orange-50  text-orange-700 border-orange-200',
  'Flagship': 'bg-purple-50  text-purple-700 border-purple-200',
}

export function ImportanceBadge({ importance, className }: { importance: Importance; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        styles[importance],
        className
      )}
    >
      {importance === 'Flagship' ? '⭐ Flagship' : importance}
    </span>
  )
}
