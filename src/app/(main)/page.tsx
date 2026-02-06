import { createClient } from '@/lib/supabase/server'
import { Users, Calendar, DollarSign, CheckCircle } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import Link from 'next/link'
import { RevenueChart } from '@/features/dashboard/components/RevenueChart'
import { StatusBadge } from '@/shared/components/StatusBadge'
import { confirmAppointment } from '@/actions/appointments'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const doctorId = user.id
  const today = new Date()

  // Patients count
  const { count: totalPatients } = await supabase
    .from('patients')
    .select('id', { count: 'exact', head: true })
    .eq('doctor_id', doctorId)

  // Today appointments count
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate()).toISOString()
  const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1).toISOString()
  const { count: todayAppointments } = await supabase
    .from('appointments')
    .select('id', { count: 'exact', head: true })
    .eq('doctor_id', doctorId)
    .gte('start_time', todayStart)
    .lt('start_time', todayEnd)

  // Month revenue
  const monthStartStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-01`
  const { data: revenueData } = await supabase
    .from('payments')
    .select('amount')
    .eq('doctor_id', doctorId)
    .eq('status', 'paid')
    .gte('payment_date', monthStartStr)
  const monthRevenue = revenueData?.reduce((sum, p) => sum + Number(p.amount), 0) || 0

  // Completion rate
  const { data: allApts } = await supabase
    .from('appointments')
    .select('status')
    .eq('doctor_id', doctorId)
  let completionRate = 0
  if (allApts && allApts.length > 0) {
    const completed = allApts.filter(a => a.status === 'completed').length
    completionRate = Math.round((completed / allApts.length) * 100)
  }

  // Revenue chart data - last 7 days
  const chartData: { date: string; label: string; total: number }[] = []
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab']
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    chartData.push({ date: dateStr, label: dayNames[d.getDay()], total: 0 })
  }

  const sevenDaysAgo = format(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6), 'yyyy-MM-dd')
  const { data: chartPayments } = await supabase
    .from('payments')
    .select('payment_date, amount')
    .eq('doctor_id', doctorId)
    .eq('status', 'paid')
    .gte('payment_date', sevenDaysAgo)

  if (chartPayments) {
    for (const p of chartPayments) {
      const entry = chartData.find(c => c.date === p.payment_date)
      if (entry) entry.total += Number(p.amount)
    }
  }

  // Upcoming appointments
  const { data: upcoming } = await supabase
    .from('appointments')
    .select('*, patient:patients(first_name, last_name), service:services(name)')
    .eq('doctor_id', doctorId)
    .gte('start_time', new Date().toISOString())
    .in('status', ['pending', 'confirmed'])
    .order('start_time', { ascending: true })
    .limit(5)

  const kpis = [
    { label: 'Pacientes Totales', value: (totalPatients || 0).toString(), icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Citas Hoy', value: (todayAppointments || 0).toString(), icon: Calendar, color: 'bg-amber-100 text-amber-600' },
    { label: 'Ingresos del Mes', value: `$${monthRevenue.toFixed(2)}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600' },
    { label: 'Tasa Completadas', value: `${completionRate}%`, icon: CheckCircle, color: 'bg-purple-100 text-purple-600' },
  ]

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-slate-900">Panel Principal</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">{kpi.label}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">{kpi.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${kpi.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <RevenueChart data={chartData} />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Proximas Citas</h3>
        {!upcoming || upcoming.length === 0 ? (
          <p className="text-sm text-slate-500">No hay citas proximas</p>
        ) : (
          <div className="divide-y divide-slate-200">
            {upcoming.map((apt: Record<string, unknown>) => {
              const patient = apt.patient as { first_name: string; last_name: string } | null
              const service = apt.service as { name: string } | null
              const formattedTime = format(new Date(apt.start_time as string), "EEE d MMM, h:mm a", { locale: es })
              return (
                <div key={apt.id as string} className="flex items-center justify-between py-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {patient?.first_name} {patient?.last_name}
                    </p>
                    <p className="text-xs text-slate-500">{formattedTime} - {service?.name}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <StatusBadge status={apt.status as string} />
                    {apt.status === 'pending' && (
                      <form action={async () => {
                        'use server'
                        await confirmAppointment(apt.id as string)
                      }}>
                        <button type="submit" className="text-xs px-3 py-1.5 rounded-md bg-blue-50 text-blue-600 border border-blue-200 hover:bg-blue-100 transition">
                          Confirmar
                        </button>
                      </form>
                    )}
                    <Link
                      href={`/appointments/${apt.id}`}
                      className="text-xs px-3 py-1.5 rounded-md bg-white text-slate-600 border border-slate-300 hover:bg-slate-50 transition"
                    >
                      Atender
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
