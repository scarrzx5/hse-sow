import { createClient } from '@/lib/supabase/server'
import { ItemsTable } from '@/components/items/items-table'
import type { SowItemWithOwner, Staff } from '@/lib/types'

type SearchParams = {
  work_stream?: string
  status?: string
  importance?: string
  owner_id?: string
}

export default async function ItemsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const supabase = await createClient()

  let query = supabase
    .from('sow_items')
    .select(`
      *,
      owner:staff(*),
      strategic_procurement_detail(risk_score),
      sow_updates(update_text, created_at)
    `)
    .order('created_at', { ascending: false })

  if (params.work_stream) query = query.eq('work_stream', params.work_stream)
  if (params.status)      query = query.eq('status', params.status)
  if (params.importance)  query = query.eq('importance', params.importance)
  if (params.owner_id)    query = query.eq('owner_id', params.owner_id)

  const [{ data: items }, { data: staff }] = await Promise.all([
    query,
    supabase.from('staff').select('*').order('name'),
  ])

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Schedule of Work</h1>
        <p className="text-sm text-slate-500 mt-1">All procurement items — DSE Procurement</p>
      </div>
      <ItemsTable
        items={(items as SowItemWithOwner[]) ?? []}
        staff={(staff as Staff[]) ?? []}
        currentFilters={params}
      />
    </div>
  )
}
