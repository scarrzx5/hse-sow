'use client'

import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'
import type { SowItemWithOwner } from '@/lib/types'
import type { Status, WorkStream } from '@/lib/types'

const STATUS_COLORS: Record<Status, string> = {
  'Not Started': '#94a3b8',
  'In Progress': '#3b82f6',
  'On Hold':     '#f59e0b',
  'Complete':    '#22c55e',
  'Cancelled':   '#ef4444',
}

const WORK_STREAM_COLORS = [
  '#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#64748b',
]

export function OverviewCharts({ items }: { items: SowItemWithOwner[] }) {
  // Status breakdown
  const statusCounts = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.status] = (acc[item.status] ?? 0) + 1
    return acc
  }, {})
  const statusData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }))

  // Work stream breakdown
  const workStreamCounts = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.work_stream] = (acc[item.work_stream] ?? 0) + 1
    return acc
  }, {})
  const wsData = Object.entries(workStreamCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name: name.replace(' Improvement', '').replace('Strategic ', 'Strategic\n'), value }))

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Status donut */}
      <div className="rounded-lg border bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Items by Status</h2>
        {statusData.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">No data</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
              >
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name as Status] ?? '#94a3b8'} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => [v as number, 'Items']} />
              <Legend
                formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Work stream bar */}
      <div className="rounded-lg border bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-4">Items by Work Stream</h2>
        {wsData.length === 0 ? (
          <p className="text-sm text-slate-400 py-8 text-center">No data</p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={wsData} margin={{ left: -20, bottom: 20 }}>
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#64748b' }}
                interval={0}
                angle={-25}
                textAnchor="end"
              />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip formatter={(v) => [v as number, 'Items']} />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {wsData.map((_, i) => (
                  <Cell key={i} fill={WORK_STREAM_COLORS[i % WORK_STREAM_COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
