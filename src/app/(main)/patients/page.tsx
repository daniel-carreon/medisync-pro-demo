import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { PatientSearch } from '@/features/patients/components/PatientSearch'

export default async function PatientsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: patients } = await supabase
    .from('patients')
    .select('*')
    .eq('doctor_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900">Pacientes</h1>
        <Link
          href="/patients/new"
          className="bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition"
        >
          Nuevo Paciente
        </Link>
      </div>

      <PatientSearch patients={patients || []} />
    </div>
  )
}
