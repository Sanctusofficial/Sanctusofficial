import 'server-only'

import { createServiceClient } from '@/lib/supabase-server'

export type GameKey = 'quiz' | 'bingo'

// Games are open unless switched off in game_settings (set from /admin/games).
export async function isGameOpen(key: GameKey): Promise<boolean> {
  const { data, error } = await createServiceClient().from('game_settings').select('open').eq('key', key).maybeSingle()
  if (error) {
    console.error('[game-settings] read error:', error.message)
    return true
  }
  return data?.open ?? true
}

export async function getGameSettings(): Promise<Record<GameKey, boolean>> {
  const { data } = await createServiceClient().from('game_settings').select('key, open')
  const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.open]))
  return { quiz: map.quiz ?? true, bingo: map.bingo ?? true }
}

export const CLOSED_MESSAGE: Record<GameKey, string> = {
  quiz: 'The quiz is closed. Thanks for playing!',
  bingo: 'Bingo has ended. Thanks for playing!',
}
