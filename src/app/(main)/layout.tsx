import { createClient } from '@/lib/supabase/server'
import { Sidebar } from '@/shared/components/Sidebar'

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let doctorName = 'Doctor'
  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()
    doctorName = profile?.full_name || user?.email || 'Doctor'
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar doctorName={doctorName} />
      <main className="md:ml-64 pt-16 min-h-screen">
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}
