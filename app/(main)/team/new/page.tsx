import Link from 'next/link'
import { NewMemberForm } from '@/components/team/new-member-form'
import { ChevronLeft } from 'lucide-react'

export default function NewTeamMemberPage() {
  return (
    <div className="p-6 max-w-xl mx-auto space-y-6">
      <Link href="/team" className="inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 transition-colors">
        <ChevronLeft className="h-4 w-4" />
        Back to Team
      </Link>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Team Member</h1>
        <p className="text-sm text-slate-500 mt-1">Add a new person who can own and update schedule of work items.</p>
      </div>

      <div className="rounded-lg border bg-white p-5">
        <NewMemberForm />
      </div>
    </div>
  )
}
