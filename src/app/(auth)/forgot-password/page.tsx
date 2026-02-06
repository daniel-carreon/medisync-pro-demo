import Link from 'next/link'
import { ForgotPasswordForm } from '@/features/auth/components'

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-6">
            <span className="text-xl font-bold text-white">M</span>
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">Restablecer contrasena</h1>
          <p className="mt-2 text-sm text-slate-500">Ingresa tu correo para recibir un enlace de restablecimiento</p>
        </div>

        <ForgotPasswordForm />

        <p className="text-center text-sm text-slate-500">
          <Link href="/login" className="text-blue-600 hover:underline font-medium">
            Volver al inicio de sesion
          </Link>
        </p>
      </div>
    </div>
  )
}
