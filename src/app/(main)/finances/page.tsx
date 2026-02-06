import { createClient } from '@/lib/supabase/server'
import { DollarSign } from 'lucide-react'
import { PaymentsTable } from '@/features/finances/components/PaymentsTable'

export default async function FinancesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const doctorId = user.id
  const today = new Date()
  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  // Week start (Monday)
  const dayOfWeek = today.getDay()
  const mondayOffset = dayOfWeek === 0 ? 6 : dayOfWeek - 1
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset)
  const weekStartStr = `${weekStart.getFullYear()}-${String(weekStart.getMonth() + 1).padStart(2, '0')}-${String(weekStart.getDate()).padStart(2, '0')}`

  // Month start
  const monthStartStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`

  // Fetch all payments for this month (superset)
  const { data: allPayments } = await supabase
    .from('payments')
    .select('*, appointment:appointments(*, patient:patients(first_name, last_name), service:services(name))')
    .eq('doctor_id', doctorId)
    .order('payment_date', { ascending: false })

  const paidPayments = allPayments?.filter(p => p.status === 'paid') || []

  const todayRevenue = paidPayments
    .filter(p => p.payment_date === todayStr)
    .reduce((sum, p) => sum + Number(p.amount), 0)

  const weekRevenue = paidPayments
    .filter(p => p.payment_date >= weekStartStr)
    .reduce((sum, p) => sum + Number(p.amount), 0)

  const monthRevenue = paidPayments
    .filter(p => p.payment_date >= monthStartStr)
    .reduce((sum, p) => sum + Number(p.amount), 0)

  const kpis = [
    { label: 'Ingresos Hoy', value: `$${todayRevenue.toFixed(2)}` },
    { label: 'Ingresos Esta Semana', value: `$${weekRevenue.toFixed(2)}` },
    { label: 'Ingresos Este Mes', value: `$${monthRevenue.toFixed(2)}` },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Finanzas</h1>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{kpi.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{kpi.value}</p>
              </div>
              <div className="p-3 rounded-lg bg-emerald-100 text-emerald-600">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Payments Table */}
      <PaymentsTable payments={allPayments || []} />
    </div>
  )
}
