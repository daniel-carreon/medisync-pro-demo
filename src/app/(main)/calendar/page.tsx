import { createClient } from '@/lib/supabase/server'
import { CalendarView } from '@/features/appointments/components/CalendarView'

export default async function CalendarPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: appointments } = await supabase
    .from('appointments')
    .select('*, patient:patients(first_name, last_name), service:services(name, price, duration_minutes)')
    .eq('doctor_id', user.id)
    .order('start_time', { ascending: true })

  const { data: patients } = await supabase
    .from('patients')
    .select('id, first_name, last_name')
    .eq('doctor_id', user.id)
    .order('first_name')

  const { data: services } = await supabase
    .from('services')
    .select('id, name, price, duration_minutes')
    .eq('doctor_id', user.id)
    .order('name')

  return (
    <CalendarView
      appointments={appointments || []}
      patients={patients || []}
      services={services || []}
    />
  )
}
