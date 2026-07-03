'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select'
import { updateSowItem } from '@/app/actions/items'
import { WORK_STREAMS, STATUSES, IMPORTANCES } from '@/lib/constants'
import type { SowItemWithRelations, Staff } from '@/lib/types'
import { Pencil } from 'lucide-react'

interface Props {
  item: SowItemWithRelations
  staff: Staff[]
}

export function EditItemSheet({ item, staff }: Props) {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await updateSowItem(item.id, formData)
      if (result.error) {
        setError(result.error)
      } else {
        setOpen(false)
        router.refresh()
      }
    })
  }

  return (
    <>
      <Button className="gap-2" onClick={() => setOpen(true)}>
        <Pencil className="h-4 w-4" />
        Edit Item
      </Button>

      <Sheet open={open} onOpenChange={(o) => setOpen(o)}>
        <SheetContent className="w-[520px] overflow-y-auto p-6">
          <SheetHeader>
            <SheetTitle>Edit {item.id}</SheetTitle>
          </SheetHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-6 pb-8">
            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="e-title">Title *</Label>
              <Input id="e-title" name="title" required defaultValue={item.title} />
            </div>

            <div className="space-y-1.5">
              <Label>Work Stream *</Label>
              <Select name="work_stream" defaultValue={item.work_stream}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {WORK_STREAMS.map((ws) => <SelectItem key={ws} value={ws}>{ws}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Owner</Label>
              <Select name="owner_id" defaultValue={item.owner_id ?? undefined}>
                <SelectTrigger><SelectValue placeholder="Select owner" /></SelectTrigger>
                <SelectContent>
                  {staff.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name} ({s.grade})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="e-description">Description</Label>
              <Textarea id="e-description" name="description" rows={4} defaultValue={item.description ?? ''} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="e-start">Start Date</Label>
                <Input id="e-start" name="start_date" type="date" defaultValue={item.start_date ?? ''} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-target">Target Completion</Label>
                <Input id="e-target" name="target_completion_date" type="date" defaultValue={item.target_completion_date ?? ''} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select name="status" defaultValue={item.status}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Importance</Label>
                <Select name="importance" defaultValue={item.importance}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {IMPORTANCES.map((i) => <SelectItem key={i} value={i}>{i}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Flagship</Label>
                <Select name="is_flagship" defaultValue={item.is_flagship ? 'true' : 'false'}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="false">No</SelectItem>
                    <SelectItem value="true">Yes – Flagship</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-contract">Contract Reference</Label>
                <Input id="e-contract" name="contract_reference" defaultValue={item.contract_reference ?? ''} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Saving…' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>
    </>
  )
}
