import Link from 'next/link'
import { LoginForm } from '@/features/auth/components'

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* Left panel - branding */}
      <div className="hidden md:flex md:w-1/2 bg-blue-600 text-white flex-col items-center justify-center p-12">
        <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center mb-8">
          <span className="text-4xl font-bold">M</span>
        </div>
        <h1 className="text-3xl font-bold mb-3">MediSync Pro</h1>
        <p className="text-blue-100 text-center max-w-sm">
          Sistema de Gestion Clinica profesional. Administra pacientes, citas, historial clinico y finanzas en un solo lugar.
        </p>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* Mobile logo */}
          <div className="md:hidden flex justify-center">
            <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
              <span className="text-xl font-bold text-white">M</span>
            </div>
          </div>

          <div className="text-center">
            <h2 className="text-2xl font-semibold text-slate-900">Bienvenido</h2>
            <p className="mt-2 text-sm text-slate-500">Inicia sesion en tu cuenta</p>
          </div>

          <LoginForm />

          <p className="text-center text-sm text-slate-500">
            No tienes cuenta?{' '}
            <Link href="/signup" className="text-blue-600 hover:underline font-medium">
              Registrate
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
