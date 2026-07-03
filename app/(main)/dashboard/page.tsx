import { createClient } from '@/lib/supabase/server'
import { OverviewCharts } from '@/components/dashboard/overview-charts'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { isThisWeek, daysUntil, formatDate } from '@/lib/utils'
import Link from 'next/link'
import type { SowItemWithOwner } from '@/lib/types'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: items } = await supabase
    .from('sow_items')
    .select(`
      *,
      owner:staff(*),
      strategic_procurement_detail(risk_score),
      sow_updates(update_text, created_at)
    `)
    .order('created_at', { ascending: false })

  const allItems = (items as SowItemWithOwner[]) ?? []
  const activeItems = allItems.filter((i) => !['Complete', 'Cancelled'].includes(i.status))

  const overdueItems = activeItems.filter(
    (i) => i.target_completion_date && daysUntil(i.target_completion_date) < 0
  )
  const dueSoonItems = activeItems.filter(
    (i) => i.target_completion_date && isThisWeek(i.target_completion_date)
  )

  // Top 3 at-risk: high importance + overdue or due soon
  const atRisk = activeItems
    .filter((i) => ['Flagship', 'High'].includes(i.importance))
    .sort((a, b) => {
      const scoreA = (a.strategic_procurement_detail?.risk_score ?? 0) + (a.is_flagship ? 5 : 0)
      const scoreB = (b.strategic_procurement_detail?.risk_score ?? 0) + (b.is_flagship ? 5 : 0)
      return scoreB - scoreA
    })
    .slice(0, 3)

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">DSE Procurement – Radar Tower</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Items" value={allItems.length} color="slate" />
        <StatCard label="Active" value={activeItems.length} color="blue" />
        <StatCard label="Overdue" value={overdueItems.length} color="red" />
        <StatCard label="Due This Week" value={dueSoonItems.length} color="amber" />
      </div>

      {/* Charts */}
      <OverviewCharts items={allItems} />

      {/* At-risk items */}
      {atRisk.length > 0 && (
        <div className="rounded-lg border bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">
            Top At-Risk Items
          </h2>
          <div className="space-y-3">
            {atRisk.map((item, i) => (
              <Link
                key={item.id}
                href={`/items/${item.id}`}
                className="flex items-start gap-3 p-3 rounded-md hover:bg-slate-50 transition-colors"
              >
                <span className="text-lg font-bold text-slate-300 w-5 shrink-0">#{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-slate-400">{item.id}</span>
                    <ImportanceBadge importance={item.importance} />
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="text-sm font-medium text-slate-800 mt-0.5 truncate">{item.title}</p>
                  {item.target_completion_date && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      Due {formatDate(item.target_completion_date)}
                      {daysUntil(item.target_completion_date) < 0 && (
                        <span className="ml-1 text-red-500 font-medium">
                          ({Math.abs(daysUntil(item.target_completion_date))} days overdue)
                        </span>
                      )}
                    </p>
                  )}
                </div>
                {item.strategic_procurement_detail?.risk_score != null && (
                  <div className="shrink-0 text-right">
                    <p className="text-xs text-slate-400">Risk</p>
                    <p className="text-sm font-bold text-blue-600">
                      {item.strategic_procurement_detail.risk_score.toFixed(1)}
                    </p>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label, value, color,
}: {
  label: string
  value: number
  color: 'slate' | 'blue' | 'red' | 'amber'
}) {
  const colors = {
    slate: 'bg-slate-50  border-slate-200 text-slate-700',
    blue:  'bg-blue-50   border-blue-200  text-blue-700',
    red:   'bg-red-50    border-red-200   text-red-600',
    amber: 'bg-amber-50  border-amber-200 text-amber-700',
  }
  return (
    <div className={`rounded-lg border p-4 ${colors[color]}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  )
}
