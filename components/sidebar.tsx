'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  FileText,
  Target,
  Building2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/items',     label: 'Schedule',    icon: ClipboardList   },
  { href: '/team',      label: 'Team',        icon: Users           },
  { href: '/report',    label: 'SLT Report',  icon: FileText        },
  { href: '/priorities',label: 'Priorities',  icon: Target          },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="flex w-64 shrink-0 flex-col bg-slate-900 text-slate-300">
      {/* Branding */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-slate-700/60">
        <Building2 className="h-6 w-6 text-blue-400" />
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-blue-400">HSE DSE</p>
          <p className="text-sm font-bold text-white leading-tight">Procurement</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors',
                active
                  ? 'bg-blue-600/20 text-white border-l-2 border-blue-400'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-700/60">
        <p className="text-xs text-slate-500">Schedule of Work v1.0</p>
      </div>
    </aside>
  )
}
