import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { AlertTriangle, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { StatusBadge } from '@/shared/components/StatusBadge'

export default async function PatientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: patient } = await supabase
    .from('patients')
    .select('*')
    .eq('id', id)
    .eq('doctor_id', user.id)
    .single()

  if (!patient) notFound()

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*, service:services(name), medical_note:medical_notes(*)')
    .eq('patient_id', id)
    .eq('doctor_id', user.id)
    .order('start_time', { ascending: false })

  const dobFormatted = patient.date_of_birth
    ? format(new Date(patient.date_of_birth + 'T12:00:00'), 'd MMMM yyyy', { locale: es })
    : 'No registrada'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">
          {patient.first_name} {patient.last_name}
        </h1>
        <Link href="/patients" className="text-sm text-slate-500 hover:text-slate-700">
          Volver a pacientes
        </Link>
      </div>

      {/* Patient Info Card */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Email</p>
            <p className="text-sm text-slate-900 mt-1">{patient.email || 'No registrado'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Telefono</p>
            <p className="text-sm text-slate-900 mt-1">{patient.phone || 'No registrado'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Genero</p>
            <p className="text-sm text-slate-900 mt-1">{patient.gender || 'No registrado'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Fecha de Nacimiento</p>
            <p className="text-sm text-slate-900 mt-1">{dobFormatted}</p>
          </div>
        </div>

        {/* Allergies */}
        <div className="mt-4 pt-4 border-t border-slate-200">
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Alergias</p>
          {patient.allergies && patient.allergies !== 'Ninguna' ? (
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <span className="inline-flex items-center rounded-full bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5">
                {patient.allergies}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-emerald-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Sin alergias conocidas</span>
            </div>
          )}
        </div>

        {/* Notes */}
        {patient.notes && (
          <div className="mt-4 pt-4 border-t border-slate-200">
            <p className="text-xs text-slate-500 uppercase tracking-wider mb-2">Notas</p>
            <p className="text-sm text-slate-700">{patient.notes}</p>
          </div>
        )}
      </div>

      {/* Appointment History */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Historial de Citas</h3>
        {!appointments || appointments.length === 0 ? (
          <p className="text-sm text-slate-500">No hay citas registradas</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {appointments.map((apt) => {
              const service = apt.service as { name: string } | null
              const medicalNote = Array.isArray(apt.medical_note) ? apt.medical_note[0] : apt.medical_note
              const aptDate = format(new Date(apt.start_time), "d MMM yyyy, h:mm a", { locale: es })
              return (
                <div key={apt.id} className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">{service?.name}</p>
                      <p className="text-xs text-slate-500">{aptDate}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={apt.status} />
                      <Link
                        href={`/appointments/${apt.id}`}
                        className="text-xs px-3 py-1.5 rounded-md bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition"
                      >
                        Ver
                      </Link>
                    </div>
                  </div>
                  {medicalNote && (
                    <div className="mt-2 bg-slate-50 rounded-lg p-3 space-y-1">
                      <p className="text-xs font-medium text-slate-700">Diagnostico: <span className="font-normal">{medicalNote.diagnosis}</span></p>
                      {medicalNote.prescription && (
                        <p className="text-xs font-medium text-slate-700">Receta: <span className="font-normal">{medicalNote.prescription}</span></p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
