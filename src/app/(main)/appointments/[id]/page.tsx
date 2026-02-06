import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { MedicalNoteForm } from '@/features/appointments/components/MedicalNoteForm'

export default async function AppointmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: appointment } = await supabase
    .from('appointments')
    .select('*, patient:patients(*), service:services(*)')
    .eq('id', id)
    .eq('doctor_id', user.id)
    .single()

  if (!appointment) notFound()

  const patient = appointment.patient as Record<string, unknown>
  const service = appointment.service as Record<string, unknown>

  // Get medical note if exists
  const { data: medicalNote } = await supabase
    .from('medical_notes')
    .select('*')
    .eq('appointment_id', id)
    .single()

  // Get payment if exists
  const { data: payment } = await supabase
    .from('payments')
    .select('*')
    .eq('appointment_id', id)
    .single()

  const aptDate = format(new Date(appointment.start_time), "EEEE d MMMM yyyy, h:mm a", { locale: es })
  const isActive = appointment.status === 'pending' || appointment.status === 'confirmed'

  const email = patient.email as string | null
  const phone = patient.phone as string | null
  const allergies = patient.allergies as string | null

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Consulta</h1>
        <Link href="/calendar" className="text-sm text-slate-500 hover:text-slate-700">
          Volver a agenda
        </Link>
      </div>

      {/* Patient Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Paciente</h3>
        <p className="text-lg font-semibold text-slate-900">{patient.first_name as string} {patient.last_name as string}</p>
        <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
          {email ? <span>{email}</span> : null}
          {phone ? <span>{phone}</span> : null}
        </div>
        {allergies && allergies !== 'Ninguna' ? (
          <div className="mt-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="inline-flex items-center rounded-full bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5">
              Alergias: {allergies}
            </span>
          </div>
        ) : null}
      </div>

      {/* Service & Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Servicio</h3>
          <p className="text-sm font-medium text-slate-900">{service.name as string}</p>
          <p className="text-lg font-bold text-slate-900 mt-1">${Number(service.price).toFixed(2)}</p>
          <p className="text-xs text-slate-500 mt-1">{service.duration_minutes as number} minutos</p>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-xs text-slate-500 uppercase tracking-wider mb-3">Estado</h3>
          <div className="mt-1"><StatusBadge status={appointment.status} /></div>
          <p className="text-sm text-slate-600 mt-2">{aptDate}</p>
        </div>
      </div>

      {/* Active consultation form OR completed note */}
      {isActive ? (
        <MedicalNoteForm
          appointmentId={id}
          servicePrice={Number(service.price)}
        />
      ) : appointment.status === 'completed' && medicalNote ? (
        <>
          {/* Read-only medical note */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900">Nota Medica</h3>
            <div>
              <p className="text-xs text-slate-500 uppercase tracking-wider">Diagnostico</p>
              <p className="text-sm text-slate-900 mt-1">{medicalNote.diagnosis}</p>
            </div>
            {medicalNote.prescription ? (
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Receta</p>
                <p className="text-sm text-slate-900 mt-1">{medicalNote.prescription}</p>
              </div>
            ) : null}
            {medicalNote.private_notes ? (
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider">Notas Privadas</p>
                <p className="text-sm text-slate-700 mt-1 italic">{medicalNote.private_notes}</p>
              </div>
            ) : null}
          </div>

          {/* Payment info */}
          {payment ? (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">Pago</h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-slate-900">${Number(payment.amount).toFixed(2)}</p>
                  <p className="text-xs text-slate-500">{payment.payment_method} - {payment.payment_date}</p>
                </div>
                <StatusBadge status={payment.status} />
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
