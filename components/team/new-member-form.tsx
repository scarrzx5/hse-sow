'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createStaff } from '@/app/actions/staff'

export function NewMemberForm() {
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const formData = new FormData(e.currentTarget)

    startTransition(async () => {
      const result = await createStaff(formData)
      if (result.error) {
        setError(result.error)
      } else {
        router.push('/team')
        router.refresh()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">{error}</p>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="name">Name *</Label>
        <Input id="name" name="name" required placeholder="e.g. Jordan Reeves" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="grade">Grade *</Label>
        <Input id="grade" name="grade" required placeholder="e.g. HEO" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="email">Email *</Label>
        <Input id="email" name="email" type="email" required placeholder="e.g. jordan.reeves@hse.gov.uk" />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={() => router.push('/team')}>Cancel</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Adding…' : 'Add Team Member'}
        </Button>
      </div>
    </form>
  )
}
