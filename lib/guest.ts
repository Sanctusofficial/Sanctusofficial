import 'server-only'

import { createServiceClient } from '@/lib/supabase-server'

// A guest proves who they are with the email + matric number they registered with.
// Any approved registration (for any event) counts.
export async function findGuest(email: unknown, matric: unknown) {
  const cleanEmail = String(email ?? '').trim().toLowerCase()
  const cleanMatric = String(matric ?? '').replace(/\s+/g, '').toUpperCase()
  if (!cleanEmail || !cleanMatric) return null
  const { data } = await createServiceClient()
    .from('registrations')
    .select('id, name, email, status, created_at')
    .eq('matric_number', cleanMatric)
    .order('created_at', { ascending: false })
  return (data ?? []).find((r) => (r.email ?? '').toLowerCase() === cleanEmail && r.status === 'approved') ?? null
}

// "Abdulhameed Umar Opeyemi" -> "Abdulhameed U."
export function shortName(full: string | null) {
  const parts = (full ?? '').trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'A classmate'
  const first = parts[0][0].toUpperCase() + parts[0].slice(1).toLowerCase()
  return parts[1] ? `${first} ${parts[1][0].toUpperCase()}.` : first
}
