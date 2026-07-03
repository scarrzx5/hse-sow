'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { upsertStrategicDetail } from '@/app/actions/strategic-detail'
import type { StrategicProcurementDetail } from '@/lib/types'

const SCORE_FIELDS: { key: keyof StrategicProcurementDetail; label: string; description: string }[] = [
  { key: 'value_score',            label: 'Contract Value',      description: '1 = low value, 10 = very high value' },
  { key: 'service_impact_score',   label: 'Service Impact',      description: '1 = minimal, 10 = mission-critical' },
  { key: 'contract_expiry_score',  label: 'Contract Expiry',     description: '1 = years away, 10 = imminent' },
  { key: 'supplier_market_score',  label: 'Supplier Market',     description: '1 = many suppliers, 10 = sole source' },
  { key: 'complexity_score',       label: 'Complexity',          description: '1 = simple, 10 = highly complex' },
  { key: 'audit_exposure_score',   label: 'Audit Exposure',      description: '1 = low risk, 10 = high audit focus' },
]

export function StrategicDetailForm({
  itemId,
  detail,
}: {
  itemId: string
  detail: StrategicProcurementDetail | null
}) {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await upsertStrategicDetail(itemId, formData)
      if (result.error) {
        setError(result.error)
      } else {
        router.refresh()
      }
    })
  }

  return (
    <div className="rounded-lg border border-blue-200 bg-blue-50/40 p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-blue-800 uppercase tracking-wide">
          Strategic Procurement Scores
        </h2>
        {detail?.risk_score != null && (
          <span className="text-sm font-bold text-blue-700 bg-blue-100 border border-blue-200 rounded-full px-3 py-0.5">
            Risk Score: {detail.risk_score.toFixed(1)} / 10
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="annual_value_estimate">Annual Value Estimate (£)</Label>
            <Input
              id="annual_value_estimate"
              name="annual_value_estimate"
              type="number"
              defaultValue={detail?.annual_value_estimate ?? ''}
              placeholder="0"
            />
          </div>
          <div />
          <div className="space-y-1.5">
            <Label htmlFor="site_1">Site 1</Label>
            <Input id="site_1" name="site_1" defaultValue={detail?.site_1 ?? ''} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="site_2">Site 2</Label>
            <Input id="site_2" name="site_2" defaultValue={detail?.site_2 ?? ''} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="site_3">Site 3</Label>
            <Input id="site_3" name="site_3" defaultValue={detail?.site_3 ?? ''} />
          </div>
        </div>

        <div className="border-t border-blue-200 pt-4 space-y-3">
          <p className="text-xs font-medium text-blue-700">Risk Questionnaire Scores (1–10)</p>
          <div className="grid grid-cols-2 gap-3">
            {SCORE_FIELDS.map(({ key, label, description }) => (
              <div key={key} className="space-y-1">
                <Label htmlFor={key} className="text-xs">
                  {label}
                  <span className="ml-1 font-normal text-slate-400">— {description}</span>
                </Label>
                <Input
                  id={key}
                  name={key}
                  type="number"
                  min={1}
                  max={10}
                  step={0.5}
                  defaultValue={detail?.[key] as number ?? ''}
                  placeholder="1–10"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="outline" size="sm" disabled={isPending}>
            {isPending ? 'Saving…' : 'Save Scores'}
          </Button>
        </div>
      </form>
    </div>
  )
}
