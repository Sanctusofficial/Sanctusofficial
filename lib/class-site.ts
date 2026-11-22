import 'server-only'

import { memoryUrl } from '@/lib/memories'
import { createServiceClient } from '@/lib/supabase-server'
import { getStandings } from '@/lib/team-games'

export type Person = {
  id: string
  kind: 'exco' | 'spotlight'
  name: string
  role: string
  blurb: string | null
  photoUrl: string | null
  instagram: string | null
}

const base = () => (process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL) as string
export const classPhotoUrl = (path: string) => `${base()}/storage/v1/object/public/class-photos/${path}`

// Today's date in Lagos, for birthdays.
function lagosToday() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'numeric' }).formatToParts(new Date())
  return {
    day: Number(parts.find((p) => p.type === 'day')?.value),
    month: Number(parts.find((p) => p.type === 'month')?.value),
  }
}

// Everything the home page shows. Each part fails soft: if one query breaks,
// that section is simply hidden instead of taking the page down.
export async function getClassHome() {
  const db = createServiceClient()
  const safe = async <T,>(fn: () => PromiseLike<T>, fallback: T): Promise<T> => {
    try {
      return await fn()
    } catch (error) {
      console.error('[class-site]', error)
      return fallback
    }
  }

  const [people, birthdays, shoutouts, photos, members, attended, bingoMeets, photoCount, bingoPlayers, standings] = await Promise.all([
    safe(async () => (await db.from('class_people').select('id, kind, name, role, blurb, photo_path, instagram').eq('published', true).order('sort').order('created_at')).data ?? [], []),
    safe(async () => (await db.from('class_birthdays').select('display_name, month, day')).data ?? [], []),
    safe(async () => (await db.from('class_shoutouts').select('id, from_name, to_name, message, created_at').eq('status', 'approved').order('created_at', { ascending: false }).limit(12)).data ?? [], []),
    safe(async () => (await db.from('event_memories').select('id, image_path, caption, uploader_name').eq('published', true).order('created_at', { ascending: false }).limit(16)).data ?? [], []),
    safe(async () => {
      const { data } = await db.from('registrations').select('email').eq('status', 'approved')
      return new Set((data ?? []).map((r) => (r.email ?? '').toLowerCase())).size
    }, 0),
    safe(async () => (await db.from('registrations').select('id', { count: 'exact', head: true }).not('checked_in_at', 'is', null)).count ?? 0, 0),
    safe(async () => (await db.from('bingo_targets').select('registration_id', { count: 'exact', head: true }).not('met_at', 'is', null)).count ?? 0, 0),
    safe(async () => (await db.from('event_memories').select('id', { count: 'exact', head: true }).eq('published', true)).count ?? 0, 0),
    safe(async () => (await db.from('bingo_players').select('display_name, squares, lines, first_bingo_at, blackout_at').not('player_token', 'is', null).order('lines', { ascending: false }).order('squares', { ascending: false }).order('first_bingo_at', { ascending: true, nullsFirst: false }).limit(50)).data ?? [], []),
    safe(async () => (await getStandings()).standings, []),
  ])

  const toPerson = (p: (typeof people)[number]): Person => ({
    id: p.id,
    kind: p.kind as Person['kind'],
    name: p.name,
    role: p.role,
    blurb: p.blurb,
    photoUrl: p.photo_path ? classPhotoUrl(p.photo_path) : null,
    instagram: p.instagram,
  })

  const today = lagosToday()
  const sortedBirthdays = [...birthdays].sort((a, b) => a.month - b.month || a.day - b.day)
  const firstBingo = [...bingoPlayers].filter((p) => p.first_bingo_at).sort((a, b) => Date.parse(a.first_bingo_at!) - Date.parse(b.first_bingo_at!))[0]
  const firstBlackout = [...bingoPlayers].filter((p) => p.blackout_at).sort((a, b) => Date.parse(a.blackout_at!) - Date.parse(b.blackout_at!))[0]
  const topTeam = standings.find((t) => t.total > 0) ? standings[0] : null

  return {
    exco: people.filter((p) => p.kind === 'exco').map(toPerson),
    spotlights: people.filter((p) => p.kind === 'spotlight').map(toPerson),
    birthdaysToday: sortedBirthdays.filter((b) => b.month === today.month && b.day === today.day).map((b) => b.display_name),
    birthdaysThisMonth: sortedBirthdays.filter((b) => b.month === today.month && b.day > today.day).map((b) => ({ name: b.display_name, day: b.day })),
    month: today.month,
    shoutouts,
    photos: photos.map((p) => ({ id: p.id, url: memoryUrl(p.image_path), caption: p.caption, by: p.uploader_name })),
    stats: { members, attended, bingoMeets, photos: photoCount, bingoPlayers: bingoPlayers.length },
    hallOfFame: {
      bingoChampion: bingoPlayers[0] && bingoPlayers[0].squares > 0 ? { name: bingoPlayers[0].display_name, found: bingoPlayers[0].squares, lines: bingoPlayers[0].lines } : null,
      firstBingo: firstBingo ? { name: firstBingo.display_name, at: firstBingo.first_bingo_at! } : null,
      firstBlackout: firstBlackout ? { name: firstBlackout.display_name, at: firstBlackout.blackout_at! } : null,
      topTeam: topTeam ? { name: topTeam.name, color: topTeam.color, total: topTeam.total } : null,
    },
  }
}

export type ClassHome = Awaited<ReturnType<typeof getClassHome>>
