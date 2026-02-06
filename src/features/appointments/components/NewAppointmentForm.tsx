'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { createAppointment } from '@/actions/appointments'

interface NewAppointmentFormProps {
  patients: { id: string; first_name: string; last_name: string }[]
  services: { id: string; name: string; price: number; duration_minutes: number }[]
  onClose: () => void
}

export function NewAppointmentForm({ patients, services, onClose }: NewAppointmentFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [selectedServiceId, setSelectedServiceId] = useState('')

  const selectedService = services.find(s => s.id === selectedServiceId)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    if (selectedService) {
      formData.set('durationMinutes', selectedService.duration_minutes.toString())
    }
    const result = await createAppointment(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-900">Nueva Cita</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form action={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Paciente *</label>
            <select name="patientId" required className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white">
              <option value="">Seleccionar paciente</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.first_name} {p.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Servicio *</label>
            <select
              name="serviceId"
              required
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
            >
              <option value="">Seleccionar servicio</option>
              {services.map(s => (
                <option key={s.id} value={s.id}>{s.name} - ${s.price} ({s.duration_minutes} min)</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Fecha *</label>
            <input name="date" type="date" required className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Hora *</label>
            <input name="time" type="time" required className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" />
          </div>
        </div>

        {selectedService && (
          <p className="text-xs text-slate-500">
            Duracion: {selectedService.duration_minutes} min | Precio: ${selectedService.price}
          </p>
        )}

        <input type="hidden" name="durationMinutes" value={selectedService?.duration_minutes || 30} />

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <button type="button" onClick={onClose} className="flex-1 bg-white border border-slate-300 text-slate-700 rounded-lg px-4 py-2 text-sm hover:bg-slate-50 transition">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="flex-1 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700 transition disabled:opacity-50">
            {loading ? 'Creando...' : 'Crear Cita'}
          </button>
        </div>
      </form>
    </div>
  )
}
