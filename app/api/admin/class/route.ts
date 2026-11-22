import { randomUUID } from 'crypto'
import { NextResponse } from 'next/server'

import { isAdmin } from '@/lib/admin-key'
import { classPhotoUrl } from '@/lib/class-site'
import { createServiceClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const denied = () => NextResponse.json({ error: 'Not allowed' }, { status: 401 })

// GET -> everything the class admin page manages.
export async function GET(request: Request) {
  if (!isAdmin(request)) return denied()
  const db = createServiceClient()
  const [people, shoutouts, birthdays] = await Promise.all([
    db.from('class_people').select('id, kind, name, role, blurb, photo_path, instagram, sort, published').order('kind').order('sort').order('created_at'),
    db.from('class_shoutouts').select('id, from_name, to_name, message, status, created_at').order('created_at', { ascending: false }).limit(200),
    db.from('class_birthdays').select('display_name, month, day').order('month').order('day'),
  ])
  return NextResponse.json({
    people: (people.data ?? []).map((p) => ({ ...p, photo_url: p.photo_path ? classPhotoUrl(p.photo_path) : null })),
    shoutouts: shoutouts.data ?? [],
    birthdays: birthdays.data ?? [],
  })
}

function cleanPerson(body: Record<string, unknown>) {
  const kind = body.kind === 'spotlight' ? 'spotlight' : body.kind === 'exco' ? 'exco' : null
  const name = String(body.name ?? '').trim().slice(0, 60)
  const role = String(body.role ?? '').trim().slice(0, 80)
  const blurb = String(body.blurb ?? '').trim().slice(0, 400) || null
  const instagram = String(body.instagram ?? '').trim().replace(/^@/, '').slice(0, 40) || null
  if (!kind || !name || !role) return { error: 'Name, role/headline and type are required.' }
  return { kind, name, role, blurb, instagram }
}

// POST { action, ... }
//  savePerson { id?, kind, name, role, blurb?, instagram?, photo_path? }
//  deletePerson { id } | movePerson { id, move: -1|1 } | togglePerson { id }
//  signPhoto -> one-time upload slot in the class-photos bucket
//  shoutout { id, status: 'approved'|'hidden'|'pending' } | deleteShoutout { id }
export async function POST(request: Request) {
  if (!isAdmin(request)) return denied()
  try {
    const body = await request.json()
    const db = createServiceClient()

    switch (body.action) {
      case 'savePerson': {
        const p = cleanPerson(body)
        if ('error' in p) return NextResponse.json(p, { status: 400 })
        const photo_path = typeof body.photo_path === 'string' && /^people\/[0-9a-f-]{36}\.jpg$/.test(body.photo_path) ? body.photo_path : undefined
        if (body.id) {
          const { error } = await db.from('class_people').update({ ...p, ...(photo_path ? { photo_path } : {}) }).eq('id', String(body.id))
          if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        } else {
          const { data: last } = await db.from('class_people').select('sort').eq('kind', p.kind).order('sort', { ascending: false }).limit(1).maybeSingle()
          const { error } = await db.from('class_people').insert({ ...p, photo_path: photo_path ?? null, sort: (last?.sort ?? 0) + 1 })
          if (error) return NextResponse.json({ error: error.message }, { status: 400 })
        }
        break
      }
      case 'deletePerson': {
        const { data: row } = await db.from('class_people').select('photo_path').eq('id', String(body.id)).maybeSingle()
        if (row?.photo_path) await db.storage.from('class-photos').remove([row.photo_path])
        await db.from('class_people').delete().eq('id', String(body.id))
        break
      }
      case 'togglePerson': {
        const { data: row } = await db.from('class_people').select('published').eq('id', String(body.id)).maybeSingle()
        if (row) await db.from('class_people').update({ published: !row.published }).eq('id', String(body.id))
        break
      }
      case 'movePerson': {
        const { data: row } = await db.from('class_people').select('kind').eq('id', String(body.id)).maybeSingle()
        if (!row) break
        const { data: list } = await db.from('class_people').select('id').eq('kind', row.kind).order('sort').order('created_at')
        const ids = (list ?? []).map((r) => r.id)
        const i = ids.indexOf(String(body.id))
        const j = i + (body.move === -1 ? -1 : 1)
        if (i >= 0 && j >= 0 && j < ids.length) {
          ;[ids[i], ids[j]] = [ids[j], ids[i]]
          await Promise.all(ids.map((id, index) => db.from('class_people').update({ sort: index + 1 }).eq('id', id)))
        }
        break
      }
      case 'signPhoto': {
        const path = `people/${randomUUID()}.jpg`
        const { data, error } = await db.storage.from('class-photos').createSignedUploadUrl(path)
        if (error || !data) return NextResponse.json({ error: 'Could not start the upload.' }, { status: 502 })
        return NextResponse.json({ path: data.path, token: data.token })
      }
      case 'shoutout': {
        const status = ['approved', 'hidden', 'pending'].includes(body.status) ? body.status : null
        if (!status) return NextResponse.json({ error: 'Bad status.' }, { status: 400 })
        await db.from('class_shoutouts').update({ status }).eq('id', String(body.id))
        break
      }
      case 'deleteShoutout': {
        await db.from('class_shoutouts').delete().eq('id', String(body.id))
        break
      }
      default:
        return NextResponse.json({ error: 'Unknown action.' }, { status: 400 })
    }
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }
}
