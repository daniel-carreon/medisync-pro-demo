'use client'

import { useState } from 'react'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarDays, List, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import Link from 'next/link'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { confirmAppointment, cancelAppointment } from '@/actions/appointments'
import { NewAppointmentForm } from './NewAppointmentForm'

interface CalendarViewProps {
  appointments: Record<string, unknown>[]
  patients: { id: string; first_name: string; last_name: string }[]
  services: { id: string; name: string; price: number; duration_minutes: number }[]
}

const statusColors: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-red-100 text-red-800 line-through',
}

export function CalendarView({ appointments, patients, services }: CalendarViewProps) {
  const [view, setView] = useState<'calendar' | 'list'>('calendar')
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [showNewForm, setShowNewForm] = useState(false)
  const today = new Date()

  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const getAptsForDay = (day: Date) =>
    appointments.filter((apt) => isSameDay(new Date(apt.start_time as string), day))

  const filteredAppointments = statusFilter === 'all'
    ? appointments
    : appointments.filter((a) => a.status === statusFilter)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold text-slate-900">Agenda</h1>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-300 overflow-hidden">
            <button
              onClick={() => setView('calendar')}
              className={`px-3 py-2 text-sm flex items-center gap-1 transition ${view === 'calendar' ? 'bg-blue-50 text-blue-600' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <CalendarDays className="w-4 h-4" /> Calendario
            </button>
            <button
              onClick={() => setView('list')}
              className={`px-3 py-2 text-sm flex items-center gap-1 transition ${view === 'list' ? 'bg-blue-50 text-blue-600' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
            >
              <List className="w-4 h-4" /> Lista
            </button>
          </div>
          <button
            onClick={() => setShowNewForm(true)}
            className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition flex items-center gap-1"
          >
            <Plus className="w-4 h-4" /> Nueva Cita
          </button>
        </div>
      </div>

      {showNewForm && (
        <NewAppointmentForm
          patients={patients}
          services={services}
          onClose={() => setShowNewForm(false)}
        />
      )}

      {view === 'calendar' ? (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          {/* Week navigation */}
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <button onClick={() => setWeekStart(addDays(weekStart, -7))} className="p-1 text-slate-500 hover:text-slate-700">
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate-700">
              Semana del {format(weekStart, "d MMM", { locale: es })} al {format(addDays(weekStart, 6), "d MMM yyyy", { locale: es })}
            </span>
            <button onClick={() => setWeekStart(addDays(weekStart, 7))} className="p-1 text-slate-500 hover:text-slate-700">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Calendar grid */}
          <div className="grid grid-cols-7 divide-x divide-slate-200">
            {weekDays.map((day) => (
              <div key={day.toISOString()}>
                <div className="bg-slate-50 px-2 py-3 text-center border-b border-slate-200">
                  <p className="text-xs font-medium text-slate-500 uppercase">
                    {format(day, 'EEE', { locale: es })}
                  </p>
                  <p className={`text-sm font-semibold mt-0.5 ${isSameDay(day, today) ? 'text-blue-600' : 'text-slate-900'}`}>
                    {format(day, 'd')}
                  </p>
                </div>
                <div className={`min-h-[120px] p-1.5 space-y-1 ${isSameDay(day, today) ? 'bg-blue-50/50' : ''}`}>
                  {getAptsForDay(day).map((apt) => {
                    const patient = apt.patient as { first_name: string; last_name: string } | null
                    const time = format(new Date(apt.start_time as string), 'HH:mm')
                    return (
                      <Link
                        key={apt.id as string}
                        href={`/appointments/${apt.id}`}
                        className={`block text-xs px-2 py-1 rounded cursor-pointer hover:opacity-80 truncate ${statusColors[apt.status as string] || ''}`}
                      >
                        {time} - {patient?.first_name} {patient?.last_name?.charAt(0)}.
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* List view */
        <div className="space-y-4">
          {/* Status filters */}
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${
                  statusFilter === s
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
                }`}
              >
                {s === 'all' ? 'Todas' : s === 'pending' ? 'Pendientes' : s === 'confirmed' ? 'Confirmadas' : s === 'completed' ? 'Completadas' : 'Canceladas'}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 divide-y divide-slate-200">
            {filteredAppointments.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">No hay citas</div>
            ) : (
              filteredAppointments.map((apt) => {
                const patient = apt.patient as { first_name: string; last_name: string } | null
                const service = apt.service as { name: string } | null
                const aptDate = format(new Date(apt.start_time as string), "EEE d MMM, h:mm a", { locale: es })
                return (
                  <div key={apt.id as string} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {patient?.first_name} {patient?.last_name}
                      </p>
                      <p className="text-xs text-slate-500">{aptDate} - {service?.name}</p>
                    </div>
                    <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                      <StatusBadge status={apt.status as string} />
                      {apt.status === 'pending' && (
                        <>
                          <form action={async () => { await confirmAppointment(apt.id as string) }}>
                            <button type="submit" className="text-xs px-3 py-1.5 rounded-md bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition">
                              Confirmar
                            </button>
                          </form>
                          <form action={async () => { await cancelAppointment(apt.id as string) }}>
                            <button type="submit" className="text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition">
                              Cancelar
                            </button>
                          </form>
                        </>
                      )}
                      {apt.status === 'confirmed' && (
                        <>
                          <Link href={`/appointments/${apt.id}`} className="text-xs px-3 py-1.5 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-emerald-100 transition">
                            Atender
                          </Link>
                          <form action={async () => { await cancelAppointment(apt.id as string) }}>
                            <button type="submit" className="text-xs px-3 py-1.5 rounded-md bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 transition">
                              Cancelar
                            </button>
                          </form>
                        </>
                      )}
                      {apt.status === 'completed' && (
                        <Link href={`/appointments/${apt.id}`} className="text-xs px-3 py-1.5 rounded-md bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition">
                          Ver
                        </Link>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}
    </div>
  )
}
