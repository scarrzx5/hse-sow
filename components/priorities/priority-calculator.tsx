'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/status-badge'
import { ImportanceBadge } from '@/components/importance-badge'
import { formatDate, daysUntil } from '@/lib/utils'
import type { SowItemWithOwner, PrioritisedItem, Importance } from '@/lib/types'
import { Target } from 'lucide-react'

const IMPORTANCE_SCORE: Record<Importance, number> = {
  Flagship: 10,
  High:     7,
  Medium:   4,
  Low:      1,
}

function calculatePriority(item: SowItemWithOwner): PrioritisedItem {
  const riskScore = item.strategic_procurement_detail?.risk_score ?? 0
  const importanceScore = IMPORTANCE_SCORE[item.importance]

  let deadlineUrgency = 1
  let daysLeft: number | null = null
  if (item.target_completion_date) {
    daysLeft = daysUntil(item.target_completion_date)
    if      (daysLeft <= 7)  deadlineUrgency = 10
    else if (daysLeft <= 30) deadlineUrgency = 6
    else if (daysLeft <= 90) deadlineUrgency = 3
    else                     deadlineUrgency = 1
  }

  const isOverdue = daysLeft !== null && daysLeft < 0
  const overduePenalty = isOverdue ? 5 : 0

  const score =
    (riskScore      * 0.35) +
    (importanceScore * 0.25) +
    (deadlineUrgency * 0.25) +
    (overduePenalty  * 0.15)

  // Build one-line reason from dominant factor
  const factors: string[] = []
  if (item.importance === 'Flagship') factors.push('Flagship importance')
  else if (item.importance === 'High') factors.push('High importance')
  if (isOverdue && daysLeft !== null) factors.push(`overdue by ${Math.abs(daysLeft)} days`)
  if (!isOverdue && daysLeft !== null && daysLeft <= 7) factors.push('due within 7 days')
  else if (!isOverdue && daysLeft !== null && daysLeft <= 30) factors.push('due within 30 days')
  if (riskScore >= 7) factors.push(`high risk score (${riskScore.toFixed(1)})`)

  const reason = factors.length > 0
    ? factors.join('; ')
    : `standard priority (score ${score.toFixed(2)})`

  return {
    item,
    score: Math.round(score * 100) / 100,
    reason,
  }
}

export function PriorityCalculator({ items }: { items: SowItemWithOwner[] }) {
  const [results, setResults] = useState<PrioritisedItem[] | null>(null)

  function calculate() {
    const scored = items
      .map(calculatePriority)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
    setResults(scored)
  }

  return (
    <div className="space-y-6">
      {/* Algorithm info */}
      <div className="rounded-lg border bg-white p-5">
        <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-3">Algorithm</h2>
        <code className="text-xs text-slate-600 block bg-slate-50 rounded p-3 leading-relaxed">
          Score = (risk_score × 0.35) + (importance × 0.25) + (deadline_urgency × 0.25) + (overdue_penalty × 0.15)<br />
          <br />
          importance:       Flagship=10 · High=7 · Medium=4 · Low=1<br />
          deadline_urgency: ≤7 days=10 · 8–30=6 · 31–90=3 · &gt;90=1<br />
          overdue_penalty:  5 points if past target date and not complete<br />
          risk_score:       from strategic procurement questionnaire (0 if N/A)
        </code>
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-slate-500">{items.length} eligible items</p>
          <Button onClick={calculate} className="gap-2">
            <Target className="h-4 w-4" />
            Calculate Today&apos;s Priorities
          </Button>
        </div>
      </div>

      {/* Results */}
      {results !== null && (
        <div className="rounded-lg border bg-white overflow-hidden">
          <div className="px-5 py-3.5 border-b bg-slate-50">
            <h2 className="text-sm font-semibold text-slate-700">Top 8 Priority Items</h2>
          </div>
          {results.length === 0 && (
            <p className="p-5 text-sm text-slate-400">No active items to prioritise.</p>
          )}
          <div className="divide-y">
            {results.map((result, i) => {
              const days = result.item.target_completion_date
                ? daysUntil(result.item.target_completion_date)
                : null
              const isOverdue = days !== null && days < 0

              return (
                <Link
                  key={result.item.id}
                  href={`/items/${result.item.id}`}
                  className="flex items-start gap-4 px-5 py-4 hover:bg-slate-50 transition-colors"
                >
                  {/* Rank */}
                  <div className="shrink-0 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-sm font-bold mt-0.5">
                    {i + 1}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span className="font-mono text-xs text-slate-400">{result.item.id}</span>
                      <ImportanceBadge importance={result.item.importance} />
                      <StatusBadge status={result.item.status} />
                    </div>
                    <p className="text-sm font-semibold text-slate-900 truncate">{result.item.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      <span className="font-medium text-blue-600">Why: </span>
                      {result.reason}
                    </p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-400">
                      {result.item.owner && <span>{result.item.owner.name}</span>}
                      {result.item.target_completion_date && (
                        <span className={isOverdue ? 'text-red-500 font-medium' : ''}>
                          {isOverdue
                            ? `${Math.abs(days!)}d overdue`
                            : `Due ${formatDate(result.item.target_completion_date)}`}
                        </span>
                      )}
                      {result.item.work_stream && <span>{result.item.work_stream}</span>}
                    </div>
                  </div>

                  {/* Score */}
                  <div className="shrink-0 text-right">
                    <p className="text-2xl font-bold text-slate-800">{result.score.toFixed(2)}</p>
                    <p className="text-xs text-slate-400">score</p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
