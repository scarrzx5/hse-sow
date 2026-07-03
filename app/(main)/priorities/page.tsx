import { createClient } from '@/lib/supabase/server'
import { PriorityCalculator } from '@/components/priorities/priority-calculator'
import type { SowItemWithOwner } from '@/lib/types'

export default async function PrioritiesPage() {
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('sow_items')
    .select(`
      *,
      owner:staff(*),
      strategic_procurement_detail(risk_score),
      sow_updates(update_text, created_at)
    `)
    .not('status', 'in', '("Complete","Cancelled")')

  return (
    <div className="p-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Priorities</h1>
        <p className="text-sm text-slate-500 mt-1">
          Weighted priority algorithm — risk, importance, deadline urgency, overdue penalty
        </p>
      </div>
      <PriorityCalculator items={(items as SowItemWithOwner[]) ?? []} />
    </div>
  )
}
