'use client'

import { useEffect, useState } from 'react'

const GUEST_KEY = 'sees30-class-guest'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

type Guest = { email: string; matric: string }

// Two small forms: add your birthday, or send a shoutout (approved by organizers).
export function ClassForms() {
  const [tab, setTab] = useState<'birthday' | 'shoutout'>('shoutout')
  const [guest, setGuest] = useState<Guest>({ email: '', matric: '' })
  const [month, setMonth] = useState('')
  const [day, setDay] = useState('')
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(GUEST_KEY)
      if (raw) setGuest(JSON.parse(raw) as Guest)
    } catch {
      // Type it again.
    }
  }, [])

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setResult(null)
    try {
      const url = tab === 'birthday' ? '/api/class/birthday' : '/api/class/shoutout'
      const payload = tab === 'birthday' ? { ...guest, month, day } : { ...guest, to, message }
      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error ?? 'Something went wrong.')
      try {
        localStorage.setItem(GUEST_KEY, JSON.stringify(guest))
      } catch {
        // Not remembered; fine.
      }
      if (tab === 'birthday') {
        setResult({ ok: true, text: `Saved! We'll celebrate you on ${day} ${MONTHS[Number(month) - 1]} 🎂` })
      } else {
        setResult({ ok: true, text: 'Sent! Your shoutout shows up here once an organizer approves it.' })
        setTo('')
        setMessage('')
      }
    } catch (e) {
      setResult({ ok: false, text: (e as Error).message })
    } finally {
      setBusy(false)
    }
  }

  const input = 'w-full rounded-xl border bg-background/60 p-3 text-sm'
  return (
    <form onSubmit={submit} className="neon-border space-y-3 rounded-3xl p-5 sm:p-6">
      <div className="flex gap-2 rounded-full bg-muted p-1 text-sm" role="tablist">
        {(['shoutout', 'birthday'] as const).map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => {
              setTab(t)
              setResult(null)
            }}
            className={`flex-1 rounded-full px-3 py-2 font-semibold transition ${tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
          >
            {t === 'shoutout' ? '📣 Send a shoutout' : '🎂 Add your birthday'}
          </button>
        ))}
      </div>

      {tab === 'shoutout' ? (
        <>
          <input required maxLength={60} value={to} onChange={(e) => setTo(e.target.value)} placeholder="Who's it for? (e.g. Tolu from CPE)" className={input} />
          <textarea required maxLength={240} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Say something nice: a thank you, a congrats, a big up…" className={input} />
          <p className="text-right text-xs text-muted-foreground">{message.length}/240</p>
        </>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <select required value={month} onChange={(e) => setMonth(e.target.value)} className={input} aria-label="Birthday month">
            <option value="">Month</option>
            {MONTHS.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
          <select required value={day} onChange={(e) => setDay(e.target.value)} className={input} aria-label="Birthday day">
            <option value="">Day</option>
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i + 1} value={i + 1}>{i + 1}</option>
            ))}
          </select>
          <p className="col-span-2 text-xs text-muted-foreground">Just the day and month, never the year. Your first name and initial show on the birthday board.</p>
        </div>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <input required type="email" value={guest.email} onChange={(e) => setGuest({ ...guest, email: e.target.value })} placeholder="Your registration email" className={input} />
        <input required value={guest.matric} onChange={(e) => setGuest({ ...guest, matric: e.target.value })} placeholder="Matric number" autoCapitalize="characters" className={`${input} font-mono`} />
      </div>
      <p className="text-xs text-muted-foreground">We use these only to confirm you&apos;re part of the set. They&apos;re never shown.</p>

      {result && (
        <p role="status" className={`rounded-xl p-3 text-sm ${result.ok ? 'bg-secondary/15 text-secondary' : 'bg-amber-500/15 text-amber-400'}`}>
          {result.text}
        </p>
      )}
      <button disabled={busy} className="w-full rounded-full bg-primary p-3 font-semibold text-primary-foreground shadow-[0_0_24px_oklch(0.73_0.24_355/45%)] transition hover:-translate-y-px disabled:opacity-60">
        {busy ? 'Sending…' : tab === 'shoutout' ? 'Send shoutout' : 'Save my birthday'}
      </button>
    </form>
  )
}
