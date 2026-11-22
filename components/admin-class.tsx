'use client'

import { useCallback, useEffect, useState } from 'react'

import { createBrowserAuthClient } from '@/lib/auth/browser'

type PersonRow = {
  id: string
  kind: 'exco' | 'spotlight'
  name: string
  role: string
  blurb: string | null
  photo_path: string | null
  photo_url: string | null
  instagram: string | null
  published: boolean
}
type Shoutout = { id: string; from_name: string; to_name: string; message: string; status: 'pending' | 'approved' | 'hidden'; created_at: string }
type Birthday = { display_name: string; month: number; day: number }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const card = 'rounded-2xl border border-border bg-card p-5'
const input = 'w-full rounded-lg border bg-background p-3 text-sm'
const EMPTY = { id: '', kind: 'exco' as 'exco' | 'spotlight', name: '', role: '', blurb: '', instagram: '' }

async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, 1000 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.85))
  if (!blob) throw new Error('Could not read that photo.')
  return blob
}

export function AdminClass({ adminKey }: { adminKey: string }) {
  const [people, setPeople] = useState<PersonRow[]>([])
  const [shoutouts, setShoutouts] = useState<Shoutout[]>([])
  const [birthdays, setBirthdays] = useState<Birthday[]>([])
  const [form, setForm] = useState(EMPTY)
  const [photo, setPhoto] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const call = useCallback(
    async (method: 'GET' | 'POST', body?: unknown) => {
      const response = await fetch('/api/admin/class', {
        method,
        headers: { 'Content-Type': 'application/json', 'x-admin-key': adminKey },
        body: body ? JSON.stringify(body) : undefined,
        cache: 'no-store',
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error ?? 'Request failed')
      return data
    },
    [adminKey],
  )

  const load = useCallback(async () => {
    try {
      const data = await call('GET')
      setPeople(data.people)
      setShoutouts(data.shoutouts)
      setBirthdays(data.birthdays)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [call])
  useEffect(() => void load(), [load])

  async function act(body: Record<string, unknown>) {
    setBusy(true)
    setError('')
    try {
      await call('POST', body)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function savePerson(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      let photo_path: string | undefined
      if (photo) {
        const blob = await shrink(photo)
        const slot = await call('POST', { action: 'signPhoto' })
        const { error: uploadError } = await createBrowserAuthClient()
          .storage.from('class-photos')
          .uploadToSignedUrl(slot.path, slot.token, blob, { contentType: 'image/jpeg' })
        if (uploadError) throw uploadError
        photo_path = slot.path
      }
      await call('POST', { action: 'savePerson', ...form, id: form.id || undefined, photo_path })
      setNotice(`${form.name} saved. It shows on the home page within a minute.`)
      setForm({ ...EMPTY, kind: form.kind })
      setPhoto(null)
      await load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const pending = shoutouts.filter((s) => s.status === 'pending')
  const others = shoutouts.filter((s) => s.status !== 'pending')

  function PeopleList({ kind }: { kind: 'exco' | 'spotlight' }) {
    const list = people.filter((p) => p.kind === kind)
    if (!list.length) return <p className="text-sm text-muted-foreground">None yet. This section stays hidden on the site until you add someone.</p>
    return (
      <ul className="space-y-2">
        {list.map((p, i) => (
          <li key={p.id} className={`flex items-center gap-3 rounded-xl border p-2 ${p.published ? 'border-border' : 'border-amber-500/60 opacity-60'}`}>
            {p.photo_url ? <img src={p.photo_url} alt="" className="size-12 shrink-0 rounded-lg object-cover" /> : <div className="size-12 shrink-0 rounded-lg bg-muted" />}
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted-foreground">{p.role}</p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-1 text-xs">
              <button type="button" disabled={busy || i === 0} onClick={() => void act({ action: 'movePerson', id: p.id, move: -1 })} className="rounded border px-2 py-1 disabled:opacity-30">↑</button>
              <button type="button" disabled={busy || i === list.length - 1} onClick={() => void act({ action: 'movePerson', id: p.id, move: 1 })} className="rounded border px-2 py-1 disabled:opacity-30">↓</button>
              <button
                type="button"
                onClick={() => {
                  setForm({ id: p.id, kind: p.kind, name: p.name, role: p.role, blurb: p.blurb ?? '', instagram: p.instagram ?? '' })
                  setPhoto(null)
                  document.getElementById('person-form')?.scrollIntoView({ behavior: 'smooth' })
                }}
                className="rounded border px-2 py-1"
              >
                Edit
              </button>
              <button type="button" disabled={busy} onClick={() => void act({ action: 'togglePerson', id: p.id })} className="rounded border px-2 py-1">{p.published ? 'Hide' : 'Show'}</button>
              <button type="button" disabled={busy} onClick={() => { if (window.confirm(`Remove ${p.name}?`)) void act({ action: 'deletePerson', id: p.id }) }} className="rounded border border-red-500/50 px-2 py-1 text-red-500">Delete</button>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl text-primary">Class site content</h1>
        <a href="/" target="_blank" className="text-sm text-primary underline">View home page ↗</a>
      </div>
      {error && <p role="alert" className="rounded-lg bg-amber-500/15 p-3 text-sm text-amber-400">{error}</p>}

      <section className={card}>
        <h2 className="font-display text-2xl text-secondary">Shoutouts waiting for approval ({pending.length})</h2>
        {pending.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Nothing waiting. New shoutouts from the home page land here first.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {pending.map((s) => (
              <li key={s.id} className="rounded-xl border border-border p-3 text-sm">
                <p><b>To {s.to_name}:</b> {s.message}</p>
                <p className="mt-1 text-xs text-muted-foreground">from {s.from_name} · {new Date(s.created_at).toLocaleString('en-NG', { timeZone: 'Africa/Lagos' })}</p>
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={busy} onClick={() => void act({ action: 'shoutout', id: s.id, status: 'approved' })} className="rounded-lg bg-secondary px-3 py-1.5 font-semibold text-secondary-foreground">Approve</button>
                  <button type="button" disabled={busy} onClick={() => void act({ action: 'shoutout', id: s.id, status: 'hidden' })} className="rounded-lg border px-3 py-1.5">Reject</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {others.length > 0 && (
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer text-muted-foreground">Approved & rejected ({others.length})</summary>
            <ul className="mt-2 space-y-2">
              {others.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-3 rounded-lg border border-border p-2">
                  <span className="min-w-0"><b>{s.status === 'approved' ? '✓' : '✗'} To {s.to_name}:</b> {s.message} <span className="text-xs text-muted-foreground">({s.from_name})</span></span>
                  <span className="flex shrink-0 gap-1 text-xs">
                    <button type="button" disabled={busy} onClick={() => void act({ action: 'shoutout', id: s.id, status: s.status === 'approved' ? 'hidden' : 'approved' })} className="rounded border px-2 py-1">{s.status === 'approved' ? 'Hide' : 'Approve'}</button>
                    <button type="button" disabled={busy} onClick={() => { if (window.confirm('Delete this shoutout?')) void act({ action: 'deleteShoutout', id: s.id }) }} className="rounded border border-red-500/50 px-2 py-1 text-red-500">Delete</button>
                  </span>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      <section className={card}>
        <h2 className="font-display text-2xl text-secondary">Exco</h2>
        <div className="mt-3"><PeopleList kind="exco" /></div>
        <h2 className="mt-6 font-display text-2xl text-secondary">Class spotlights</h2>
        <p className="text-sm text-muted-foreground">People pulling weight for the set: what they did and why it matters.</p>
        <div className="mt-3"><PeopleList kind="spotlight" /></div>
      </section>

      <form id="person-form" onSubmit={savePerson} className={`${card} space-y-3`}>
        <h2 className="font-display text-2xl text-secondary">{form.id ? `Edit ${form.name}` : 'Add a person'}</h2>
        <div className="flex gap-2 text-sm">
          {(['exco', 'spotlight'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setForm({ ...form, kind: k })} className={`rounded-full px-4 py-2 ${form.kind === k ? 'bg-primary text-primary-foreground' : 'border'}`}>
              {k === 'exco' ? 'Exco member' : 'Class spotlight'}
            </button>
          ))}
        </div>
        <input required maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" className={input} />
        <input required maxLength={80} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} placeholder={form.kind === 'exco' ? 'Role (e.g. Class Rep, Social Director)' : 'Headline (e.g. Built the class timetable bot)'} className={input} />
        <textarea maxLength={400} rows={3} value={form.blurb} onChange={(e) => setForm({ ...form, blurb: e.target.value })} placeholder={form.kind === 'exco' ? 'Short line about them (optional)' : 'What they did and why it matters (a few sentences)'} className={input} />
        <input maxLength={40} value={form.instagram} onChange={(e) => setForm({ ...form, instagram: e.target.value })} placeholder="Instagram handle (optional, without @)" className={input} />
        <label className="block text-sm">
          Photo {form.id && '(leave empty to keep the current one)'}
          <input type="file" accept="image/*" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-sm" />
        </label>
        <p className="text-xs text-muted-foreground">Only add people who&apos;ve agreed to be featured. A square, well-lit face photo looks best.</p>
        {notice && <p role="status" className="text-sm text-secondary">{notice}</p>}
        <div className="flex gap-2">
          <button disabled={busy} className="rounded-lg bg-primary px-5 py-3 font-semibold text-primary-foreground disabled:opacity-60">{busy ? 'Saving…' : form.id ? 'Save changes' : 'Add to site'}</button>
          {form.id && <button type="button" onClick={() => { setForm(EMPTY); setPhoto(null) }} className="rounded-lg border px-4">Cancel</button>}
        </div>
      </form>

      <section className={card}>
        <h2 className="font-display text-2xl text-secondary">Birthdays ({birthdays.length})</h2>
        {birthdays.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Classmates add their own from the home page.</p>
        ) : (
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
            {birthdays.map((b, i) => (
              <li key={`${b.display_name}-${i}`} className="flex justify-between rounded-lg bg-muted/60 px-3 py-2">
                <span className="truncate">{b.display_name}</span>
                <span className="shrink-0 text-muted-foreground">{b.day} {MONTHS[b.month - 1]}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
