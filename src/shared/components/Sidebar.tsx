'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Calendar, Users, DollarSign, Menu, X, LogOut } from 'lucide-react'
import { signout } from '@/actions/auth'

const navItems = [
  { label: 'Inicio', href: '/', icon: Home },
  { label: 'Agenda', href: '/calendar', icon: Calendar },
  { label: 'Pacientes', href: '/patients', icon: Users },
  { label: 'Finanzas', href: '/finances', icon: DollarSign },
]

interface SidebarProps {
  doctorName: string
}

export function Sidebar({ doctorName }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/'
    return pathname.startsWith(href)
  }

  const sidebarContent = (
    <>
      <div className="px-6 py-5 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-lg font-bold text-white">M</span>
          </div>
          <span className="text-lg font-semibold text-slate-900">MediSync</span>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                active
                  ? 'bg-blue-50 text-blue-600 font-medium'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="px-6 py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">MediSync Pro v1.0</p>
      </div>
    </>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-white border-r border-slate-200 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-40 flex items-center justify-between px-4">
        <button onClick={() => setMobileOpen(true)} className="p-2 text-slate-600 hover:text-slate-900">
          <Menu className="w-6 h-6" />
        </button>
        <span className="text-sm font-medium text-slate-900 truncate mx-2">{doctorName}</span>
        <form action={signout}>
          <button type="submit" className="p-2 text-slate-500 hover:text-slate-700">
            <LogOut className="w-5 h-5" />
          </button>
        </form>
      </header>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 bottom-0 w-64 bg-white flex flex-col shadow-xl">
            <div className="flex justify-end p-2">
              <button onClick={() => setMobileOpen(false)} className="p-2 text-slate-500 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop header */}
      <header className="hidden md:flex fixed top-0 left-64 right-0 h-16 bg-white border-b border-slate-200 z-20 items-center justify-end px-6">
        <div className="flex items-center gap-4">
          <span className="text-sm text-slate-700">{doctorName}</span>
          <form action={signout}>
            <button type="submit" className="text-sm text-slate-500 hover:text-red-600 transition flex items-center gap-2">
              <LogOut className="w-4 h-4" />
              Salir
            </button>
          </form>
        </div>
      </header>
    </>
  )
}
