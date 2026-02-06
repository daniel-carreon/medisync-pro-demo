'use client'

import { useState } from 'react'
import { completeAppointment } from '@/actions/appointments'

interface MedicalNoteFormProps {
  appointmentId: string
  servicePrice: number
}

export function MedicalNoteForm({ appointmentId, servicePrice }: MedicalNoteFormProps) {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    formData.set('appointmentId', appointmentId)
    formData.set('amount', servicePrice.toString())
    const result = await completeAppointment(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
  }

  return (
    <form action={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-5">
      <h3 className="text-sm font-semibold text-slate-900">Completar Consulta</h3>

      <div>
        <label htmlFor="diagnosis" className="block text-sm font-medium text-slate-700">Diagnostico *</label>
        <textarea
          id="diagnosis"
          name="diagnosis"
          required
          rows={3}
          className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[100px]"
          placeholder="Descripcion del diagnostico..."
        />
      </div>

      <div>
        <label htmlFor="prescription" className="block text-sm font-medium text-slate-700">Receta</label>
        <textarea
          id="prescription"
          name="prescription"
          rows={3}
          className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[100px]"
          placeholder="Medicamentos, dosis, frecuencia..."
        />
      </div>

      <div>
        <label htmlFor="privateNotes" className="block text-sm font-medium text-slate-700">Notas Privadas</label>
        <p className="text-xs text-slate-400 mt-0.5">Solo visibles para ti</p>
        <textarea
          id="privateNotes"
          name="privateNotes"
          rows={2}
          className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-h-[80px]"
          placeholder="Observaciones privadas..."
        />
      </div>

      <div>
        <label htmlFor="paymentMethod" className="block text-sm font-medium text-slate-700">Metodo de Pago</label>
        <select
          id="paymentMethod"
          name="paymentMethod"
          className="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
        >
          <option value="Efectivo">Efectivo</option>
          <option value="Tarjeta">Tarjeta</option>
          <option value="Transferencia">Transferencia</option>
        </select>
      </div>

      <div className="bg-slate-50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-600">Total a cobrar:</span>
          <span className="text-lg font-bold text-slate-900">${servicePrice.toFixed(2)}</span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-emerald-600 text-white rounded-lg px-4 py-2.5 font-medium hover:bg-emerald-700 transition disabled:opacity-50"
      >
        {loading ? 'Procesando...' : 'Completar Consulta'}
      </button>
    </form>
  )
}
