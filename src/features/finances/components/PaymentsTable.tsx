'use client'

import { useState } from 'react'
import { StatusBadge } from '@/shared/components/StatusBadge'

interface PaymentsTableProps {
  payments: Record<string, unknown>[]
}

export function PaymentsTable({ payments }: PaymentsTableProps) {
  const [filter, setFilter] = useState<string>('all')

  const filtered = filter === 'all'
    ? payments
    : payments.filter(p => p.status === filter)

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {['all', 'paid', 'pending'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? 'Todos' : f === 'paid' ? 'Pagados' : 'Pendientes'}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Paciente</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3 hidden md:table-cell">Servicio</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Monto</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3 hidden md:table-cell">Metodo</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3">Estado</th>
              <th className="text-left text-xs font-medium text-slate-500 uppercase tracking-wider px-6 py-3 hidden lg:table-cell">Fecha</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-sm text-slate-500">
                  No hay pagos registrados
                </td>
              </tr>
            ) : (
              filtered.map((payment) => {
                const appointment = payment.appointment as Record<string, unknown> | null
                const patient = appointment?.patient as { first_name: string; last_name: string } | null
                const service = appointment?.service as { name: string } | null
                return (
                  <tr key={payment.id as string} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4 text-sm font-medium text-slate-900">
                      {patient?.first_name} {patient?.last_name}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 hidden md:table-cell">
                      {service?.name}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      ${Number(payment.amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 hidden md:table-cell">
                      {payment.payment_method as string}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={payment.status as string} />
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 hidden lg:table-cell">
                      {payment.payment_date as string}
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
