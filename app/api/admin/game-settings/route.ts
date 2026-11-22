import { NextResponse } from 'next/server'

import { isAdmin } from '@/lib/admin-key'
import { getGameSettings } from '@/lib/game-settings'
import { createServiceClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const denied = () => NextResponse.json({ error: 'Not allowed' }, { status: 401 })

// GET -> { quiz: boolean, bingo: boolean }
export async function GET(request: Request) {
  if (!isAdmin(request)) return denied()
  return NextResponse.json(await getGameSettings())
}

// POST { key: 'quiz' | 'bingo', open: boolean }
export async function POST(request: Request) {
  if (!isAdmin(request)) return denied()
  try {
    const { key, open } = await request.json()
    if (key !== 'quiz' && key !== 'bingo') return NextResponse.json({ error: 'Unknown game.' }, { status: 400 })
    const { error } = await createServiceClient()
      .from('game_settings')
      .upsert({ key, open: Boolean(open), updated_at: new Date().toISOString() })
    if (error) return NextResponse.json({ error: error.message }, { status: 502 })
    return NextResponse.json(await getGameSettings())
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
}
