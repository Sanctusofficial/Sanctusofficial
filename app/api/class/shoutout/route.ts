import { NextResponse } from 'next/server'

import { findGuest, shortName } from '@/lib/guest'
import { createServiceClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

// POST { email, matric, to, message } -> a shoutout waiting for organizer approval.
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const guest = await findGuest(body.email, body.matric)
    if (!guest) return NextResponse.json({ error: "We couldn't find an approved registration with that email and matric number." }, { status: 404 })
    const to = String(body.to ?? '').trim().slice(0, 60)
    const message = String(body.message ?? '').trim().replace(/\s+/g, ' ').slice(0, 240)
    if (!to || !message) return NextResponse.json({ error: 'Say who it’s for and what you want to say.' }, { status: 400 })

    const db = createServiceClient()
    // A few per person per day keeps the wall fun, not spammy.
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    const { count } = await db.from('class_shoutouts').select('id', { count: 'exact', head: true }).eq('registration_id', guest.id).gte('created_at', since)
    if ((count ?? 0) >= 5) return NextResponse.json({ error: 'You’ve sent 5 shoutouts today. Come back tomorrow!' }, { status: 429 })

    const { error } = await db.from('class_shoutouts').insert({
      registration_id: guest.id,
      from_name: shortName(guest.name),
      to_name: to,
      message,
    })
    if (error) return NextResponse.json({ error: 'Could not send. Try again.' }, { status: 502 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
}
