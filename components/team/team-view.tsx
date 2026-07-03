'use client'

import { useState } from 'react'
import Link from 'next/link'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { formatDate, daysUntil } from '@/lib/utils'
import type { Staff, SowItemWithOwner } from '@/lib/types'

interface Props {
  items: SowItemWithOwner[]
  staff: Staff[]
}

export function TeamView({ items, staff }: Props) {
  // Group by owner
  const grouped = new Map<string, { person: Staff | null; items: SowItemWithOwner[] }>()

  // Unassigned bucket
  grouped.set('__unassigned__', { person: null, items: [] })

  for (const item of items) {
    const key = item.owner_id ?? '__unassigned__'
    if (!grouped.has(key)) {
      grouped.set(key, { person: item.owner, items: [] })
    }
    grouped.get(key)!.items.push(item)
  }

  // Remove empty unassigned bucket
  if (grouped.get('__unassigned__')!.items.length === 0) {
    grouped.delete('__unassigned__')
  }

  return (
    <div className="space-y-6">
      {grouped.size === 0 && (
        <p className="text-sm text-slate-400">No active items.</p>
      )}

      {[...grouped.values()].map(({ person, items: personItems }) => {
        const initials = person?.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase()
          .slice(0, 2) ?? '?'

        return (
          <div key={person?.id ?? 'unassigned'} className="rounded-lg border bg-white overflow-hidden">
            {/* Person header */}
            <div className="flex items-center gap-3 px-5 py-3.5 bg-slate-50 border-b">
              <div className="h-9 w-9 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-semibold shrink-0">
                {initials}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{person?.name ?? 'Unassigned'}</p>
                {person && <p className="text-xs text-slate-500">{person.grade} · {person.email}</p>}
              </div>
              <span className="ml-auto text-sm text-slate-500">{personItems.length} active item{personItems.length !== 1 ? 's' : ''}</span>
            </div>

            {/* Items table */}
            <div className="divide-y">
              {personItems.map((item) => {
                const days = item.target_completion_date ? daysUntil(item.target_completion_date) : null
                const isOverdue = days !== null && days < 0
                const latestUpdate = item.sow_updates?.[0]

                return (
                  <Link
                    key={item.id}
                    href={`/items/${item.id}`}
                    className="flex items-start gap-4 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                  >
                    <div className="w-[110px] shrink-0">
                      <span className="font-mono text-xs text-slate-400">{item.id}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{item.title}</p>
                      {latestUpdate && (
                        <p className="text-xs text-slate-400 mt-0.5 truncate">
                          {latestUpdate.update_text}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-slate-500 hidden sm:inline">{item.work_stream}</span>
                      <StatusBadge status={item.status} />
                      {item.target_completion_date && (
                        <span className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                          {isOverdue ? `${Math.abs(days!)}d late` : formatDate(item.target_completion_date)}
                        </span>
                      )}
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
