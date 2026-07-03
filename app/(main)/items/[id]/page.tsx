import { notFound } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { AddUpdateDialog } from '@/components/items/add-update-dialog'
import { EditItemSheet } from '@/components/items/edit-item-sheet'
import { StrategicDetailForm } from '@/components/items/strategic-detail-form'
import { formatDate } from '@/lib/utils'
import { ChevronLeft, Star } from 'lucide-react'
import type { SowItemWithRelations, Staff } from '@/lib/types'

export default async function ItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: item }, { data: staff }] = await Promise.all([
    supabase
      .from('sow_items')
      .select(`
        *,
        owner:staff(*),
        strategic_procurement_detail(*),
        sow_updates(*, author:staff(*))
      `)
      .eq('id', id)
      .order('created_at', { referencedTable: 'sow_updates', ascending: false })
      .single(),
    supabase.from('staff').select('*').order('name'),
  ])

  if (!item) notFound()

  const typedItem = item as unknown as SowItemWithRelations
  const isSP = typedItem.work_stream === 'Strategic Procurement'

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Back */}
      <Link href="/items" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors">
        <ChevronLeft className="h-4 w-4" />
        Back to Schedule
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-mono text-slate-400">{typedItem.id}</p>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            {typedItem.is_flagship && <Star className="h-5 w-5 fill-amber-400 text-amber-400" />}
            {typedItem.title}
          </h1>
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={typedItem.status} />
            <ImportanceBadge importance={typedItem.importance} />
            <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full border border-slate-200">
              {typedItem.work_stream}
            </span>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <AddUpdateDialog itemId={typedItem.id} staff={(staff as Staff[]) ?? []} />
          <EditItemSheet item={typedItem} staff={(staff as Staff[]) ?? []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Details card */}
          <div className="rounded-lg border bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Details</h2>

            {typedItem.description && (
              <div>
                <p className="text-xs text-slate-400 mb-1">Description</p>
                <p className="text-sm text-slate-700 whitespace-pre-wrap">{typedItem.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <Field label="Owner" value={typedItem.owner?.name ?? '—'} />
              <Field label="Grade" value={typedItem.owner?.grade ?? '—'} />
              <Field label="Start Date" value={typedItem.start_date ? formatDate(typedItem.start_date) : '—'} />
              <Field label="Target Completion" value={typedItem.target_completion_date ? formatDate(typedItem.target_completion_date) : '—'} />
              {typedItem.contract_reference && (
                <Field label="Contract Reference" value={typedItem.contract_reference} />
              )}
            </div>
          </div>

          {/* Strategic Procurement scores */}
          {isSP && (
            <StrategicDetailForm
              itemId={typedItem.id}
              detail={typedItem.strategic_procurement_detail}
            />
          )}

          {/* Update log */}
          <div className="rounded-lg border bg-white p-5 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">
              Update Log ({typedItem.sow_updates?.length ?? 0})
            </h2>

            {typedItem.sow_updates?.length === 0 && (
              <p className="text-sm text-slate-400">No updates recorded yet.</p>
            )}

            <div className="space-y-4">
              {typedItem.sow_updates?.map((u) => (
                <div key={u.id} className="border-l-2 border-slate-200 pl-4 py-0.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                    <span>{formatDate(u.created_at)}</span>
                    {u.author && <><span>·</span><span className="font-medium text-slate-500">{u.author.name}</span></>}
                    {u.status_at_time && (
                      <><span>·</span><StatusBadge status={u.status_at_time as any} /></>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{u.update_text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar meta */}
        <div className="space-y-4">
          <div className="rounded-lg border bg-white p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Meta</h3>
            <Field label="Created" value={formatDate(typedItem.created_at)} />
            <Field label="Last updated" value={formatDate(typedItem.updated_at)} />
            {isSP && typedItem.strategic_procurement_detail?.risk_score != null && (
              <div>
                <p className="text-xs text-slate-400">Risk Score</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-2 rounded-full bg-slate-100">
                    <div
                      className="h-2 rounded-full bg-blue-500"
                      style={{ width: `${(typedItem.strategic_procurement_detail.risk_score / 10) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-semibold text-slate-700">
                    {typedItem.strategic_procurement_detail.risk_score.toFixed(1)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400">{label}</p>
      <p className="text-sm text-slate-800 font-medium mt-0.5">{value}</p>
    </div>
  )
}
