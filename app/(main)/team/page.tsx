import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { TeamView } from '@/components/team/team-view'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Plus } from 'lucide-react'
import type { Staff, SowItemWithOwner } from '@/lib/types'

export default async function TeamPage() {
  const supabase = await createClient()

  const [{ data: items }, { data: staff }] = await Promise.all([
    supabase
      .from('sow_items')
      .select(`
        *,
        owner:staff(*),
        strategic_procurement_detail(risk_score),
        sow_updates(update_text, created_at)
      `)
      .not('status', 'in', '("Complete","Cancelled")')
      .order('target_completion_date', { ascending: true, nullsFirst: false }),
    supabase.from('staff').select('*').order('name'),
  ])

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Team View</h1>
          <p className="text-sm text-slate-500 mt-1">Active items grouped by owner</p>
        </div>
        <Link href="/team/new" className={cn(buttonVariants(), "gap-2")}>
          <Plus className="h-4 w-4" />
          New Team Member
        </Link>
      </div>
      <TeamView
        items={(items as SowItemWithOwner[]) ?? []}
        staff={(staff as Staff[]) ?? []}
      />
    </div>
  )
}
