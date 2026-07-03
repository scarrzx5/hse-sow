'use client'

import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { NewItemDialog } from '@/components/items/new-item-dialog'
import type { SowItemWithOwner, Staff } from '@/lib/types'
import { WORK_STREAMS, STATUSES, IMPORTANCES } from '@/lib/constants'
import { formatDate, daysUntil } from '@/lib/utils'

interface Props {
  items: SowItemWithOwner[]
  staff: Staff[]
  currentFilters: Record<string, string | undefined>
}

export function ItemsTable({ items, staff, currentFilters }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (value && value !== 'all') {
      params.set(key, value)
    } else {
      params.delete(key)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  function clearFilters() {
    router.push(pathname)
  }

  const hasFilters = Object.values(currentFilters).some(Boolean)

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={currentFilters.work_stream ?? 'all'}
          onValueChange={(v) => setFilter('work_stream', v ?? '')}
        >
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Work stream" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All work streams</SelectItem>
            {WORK_STREAMS.map((ws) => (
              <SelectItem key={ws} value={ws}>{ws}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentFilters.status ?? 'all'}
          onValueChange={(v) => setFilter('status', v ?? '')}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s}>{s}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentFilters.importance ?? 'all'}
          onValueChange={(v) => setFilter('importance', v ?? '')}
        >
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Importance" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All importance</SelectItem>
            {IMPORTANCES.map((i) => (
              <SelectItem key={i} value={i}>{i}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={currentFilters.owner_id ?? 'all'}
          onValueChange={(v) => setFilter('owner_id', v ?? '')}
        >
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Owner" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All owners</SelectItem>
            {staff.map((s) => (
              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}

        <div className="ml-auto">
          <NewItemDialog staff={staff} />
        </div>
      </div>

      {/* Count */}
      <p className="text-sm text-slate-500">{items.length} items</p>

      {/* Table */}
      <div className="rounded-lg border bg-white overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50">
              <TableHead className="w-[120px]">ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead className="w-[180px]">Work Stream</TableHead>
              <TableHead className="w-[130px]">Owner</TableHead>
              <TableHead className="w-[110px]">Status</TableHead>
              <TableHead className="w-[100px]">Importance</TableHead>
              <TableHead className="w-[100px]">Due Date</TableHead>
              <TableHead className="w-[80px]">Days</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 && (
              <TableRow>
                <TableCell colSpan={8} className="py-12 text-center text-slate-400">
                  No items found
                </TableCell>
              </TableRow>
            )}
            {items.map((item) => {
              const days = item.target_completion_date ? daysUntil(item.target_completion_date) : null
              const isOverdue = days !== null && days < 0 && !['Complete', 'Cancelled'].includes(item.status)

              return (
                <TableRow
                  key={item.id}
                  className="cursor-pointer hover:bg-slate-50 transition-colors"
                  onClick={() => router.push(`/items/${item.id}`)}
                >
                  <TableCell className="font-mono text-xs text-slate-500">{item.id}</TableCell>
                  <TableCell className="font-medium text-slate-900 max-w-[260px]">
                    <Link
                      href={`/items/${item.id}`}
                      className="hover:text-blue-600 transition-colors"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.is_flagship && <span className="mr-1">⭐</span>}
                      {item.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <span className="text-xs text-slate-600">{item.work_stream}</span>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.owner?.name ?? <span className="text-slate-400">Unassigned</span>}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell>
                    <ImportanceBadge importance={item.importance} />
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">
                    {item.target_completion_date ? formatDate(item.target_completion_date) : '—'}
                  </TableCell>
                  <TableCell>
                    {days !== null ? (
                      <span className={isOverdue ? 'text-xs font-medium text-red-600' : 'text-xs text-slate-500'}>
                        {isOverdue ? `${Math.abs(days)}d late` : `${days}d`}
                      </span>
                    ) : '—'}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
