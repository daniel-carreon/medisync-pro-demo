import { NewPatientForm } from '@/features/patients/components/NewPatientForm'

export default function NewPatientPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Nuevo Paciente</h1>
      <NewPatientForm />
    </div>
  )
}
