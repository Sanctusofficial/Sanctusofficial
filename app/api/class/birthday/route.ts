import { NextResponse } from 'next/server'

import { findGuest, shortName } from '@/lib/guest'
import { createServiceClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

// POST { email, matric, month, day } -> add or update your birthday (day + month only).
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const guest = await findGuest(body.email, body.matric)
    if (!guest) return NextResponse.json({ error: "We couldn't find an approved registration with that email and matric number." }, { status: 404 })
    const month = Math.trunc(Number(body.month))
    const day = Math.trunc(Number(body.day))
    if (!(month >= 1 && month <= 12) || !(day >= 1 && day <= DAYS_IN_MONTH[month - 1])) {
      return NextResponse.json({ error: 'Pick a valid date.' }, { status: 400 })
    }
    const name = shortName(guest.name)
    const { error } = await createServiceClient()
      .from('class_birthdays')
      .upsert({ registration_id: guest.id, display_name: name, month, day })
    if (error) return NextResponse.json({ error: 'Could not save. Try again.' }, { status: 502 })
    return NextResponse.json({ success: true, name })
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
}
