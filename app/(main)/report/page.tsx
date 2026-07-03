import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { formatDate } from '@/lib/utils'
import type { SowItemWithOwner, WorkStream } from '@/lib/types'
import { Building2 } from 'lucide-react'

export default async function ReportPage() {
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('sow_items')
    .select(`
      *,
      owner:staff(*),
      strategic_procurement_detail(risk_score),
      sow_updates(update_text, created_at)
    `)
    .or('is_flagship.eq.true,importance.in.("High","Flagship")')
    .order('importance', { ascending: false })
    .order('target_completion_date', { ascending: true, nullsFirst: false })

  const reportItems = (items as SowItemWithOwner[]) ?? []

  // Group by work stream
  const grouped = reportItems.reduce<Record<WorkStream, SowItemWithOwner[]>>(
    (acc, item) => {
      if (!acc[item.work_stream]) acc[item.work_stream] = []
      acc[item.work_stream].push(item)
      return acc
    },
    {} as Record<WorkStream, SowItemWithOwner[]>
  )

  const today = new Date().toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="p-6 max-w-4xl mx-auto print:p-8">
      {/* Print button */}
      <div className="flex justify-end mb-6 print:hidden">
        <button
          onClick={() => window.print()}
          className="text-sm text-slate-600 border border-slate-300 rounded-md px-4 py-2 hover:bg-slate-50 transition-colors"
        >
          Print / Save as PDF
        </button>
      </div>

      {/* Report header */}
      <div className="flex items-center justify-between pb-4 border-b-2 border-slate-900 mb-6">
        <div className="flex items-center gap-3">
          <Building2 className="h-6 w-6 text-slate-700 print:hidden" />
          <div>
            <h1 className="text-xl font-bold text-slate-900">HSE DSE Procurement</h1>
            <p className="text-sm text-slate-500">Senior Leadership Report – Schedule of Work</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">{today}</p>
      </div>

      <p className="text-xs text-slate-500 mb-6 italic">
        Showing Flagship and High importance items only ({reportItems.length} items)
      </p>

      {Object.entries(grouped).length === 0 && (
        <p className="text-sm text-slate-400">No flagged items to report.</p>
      )}

      {Object.entries(grouped).map(([workStream, wsItems]) => (
        <div key={workStream} className="mb-8 break-inside-avoid">
          <h2 className="text-sm font-bold text-white bg-slate-800 px-4 py-2 rounded-md mb-3 print:bg-slate-900">
            {workStream}
          </h2>

          <div className="space-y-3">
            {wsItems.map((item) => {
              const latestUpdate = item.sow_updates?.[0]
              return (
                <div key={item.id} className="rounded-lg border bg-white p-4 print:border-slate-300">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="font-mono text-xs text-slate-400">{item.id}</span>
                        <ImportanceBadge importance={item.importance} />
                        <StatusBadge status={item.status} />
                      </div>
                      <h3 className="font-semibold text-slate-900 text-sm">
                        {item.is_flagship && '⭐ '}{item.title}
                      </h3>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="text-xs text-slate-500">{item.owner?.name ?? 'Unassigned'}</p>
                      {item.target_completion_date && (
                        <p className="text-xs text-slate-400">
                          Due {formatDate(item.target_completion_date)}
                        </p>
                      )}
                    </div>
                  </div>

                  {latestUpdate && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <p className="text-xs text-slate-400 mb-0.5">Latest update — {formatDate(latestUpdate.created_at)}</p>
                      <p className="text-sm text-slate-600 italic">"{latestUpdate.update_text}"</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <div className="mt-8 pt-4 border-t border-slate-200 text-xs text-slate-400 print:block">
        <p>Generated {today} · HSE DSE Procurement · Schedule of Work App</p>
      </div>
    </div>
  )
}
