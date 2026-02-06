'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function confirmAppointment(appointmentId: string) {
  const supabase = await createClient()
  await supabase
    .from('appointments')
    .update({ status: 'confirmed' })
    .eq('id', appointmentId)
  revalidatePath('/')
  revalidatePath('/calendar')
}

export async function cancelAppointment(appointmentId: string) {
  const supabase = await createClient()
  await supabase
    .from('appointments')
    .update({ status: 'cancelled' })
    .eq('id', appointmentId)
  revalidatePath('/')
  revalidatePath('/calendar')
}

export async function completeAppointment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const appointmentId = formData.get('appointmentId') as string
  const diagnosis = formData.get('diagnosis') as string
  const prescription = formData.get('prescription') as string
  const privateNotes = formData.get('privateNotes') as string
  const paymentMethod = formData.get('paymentMethod') as string
  const amount = parseFloat(formData.get('amount') as string)

  // 1. Create medical note
  await supabase.from('medical_notes').insert({
    appointment_id: appointmentId,
    doctor_id: user.id,
    diagnosis,
    prescription: prescription || null,
    private_notes: privateNotes || null,
  })

  // 2. Create payment
  await supabase.from('payments').insert({
    appointment_id: appointmentId,
    doctor_id: user.id,
    amount,
    status: 'paid',
    payment_method: paymentMethod,
  })

  // 3. Update appointment status
  await supabase
    .from('appointments')
    .update({ status: 'completed' })
    .eq('id', appointmentId)

  revalidatePath('/')
  revalidatePath('/calendar')
  revalidatePath('/finances')
  redirect('/calendar')
}

export async function createAppointment(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const patientId = formData.get('patientId') as string
  const serviceId = formData.get('serviceId') as string
  const date = formData.get('date') as string
  const time = formData.get('time') as string
  const durationMinutes = parseInt(formData.get('durationMinutes') as string)

  const startTime = new Date(`${date}T${time}`)
  const endTime = new Date(startTime.getTime() + durationMinutes * 60000)

  const { error } = await supabase.from('appointments').insert({
    doctor_id: user.id,
    patient_id: patientId,
    service_id: serviceId,
    start_time: startTime.toISOString(),
    end_time: endTime.toISOString(),
    status: 'pending',
  })

  if (error) return { error: error.message }

  revalidatePath('/calendar')
  revalidatePath('/')
  redirect('/calendar')
}

export async function createPatient(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase.from('patients').insert({
    doctor_id: user.id,
    first_name: formData.get('firstName') as string,
    last_name: formData.get('lastName') as string,
    email: (formData.get('email') as string) || null,
    phone: (formData.get('phone') as string) || null,
    gender: (formData.get('gender') as string) || null,
    date_of_birth: (formData.get('dateOfBirth') as string) || null,
    allergies: (formData.get('allergies') as string) || null,
    notes: (formData.get('notes') as string) || null,
  })

  if (error) return { error: error.message }

  revalidatePath('/patients')
  revalidatePath('/')
  redirect('/patients')
}
