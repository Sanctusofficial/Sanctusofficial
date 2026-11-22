import type { Metadata } from 'next'
import Link from 'next/link'

import { EventDetails } from '@/components/event-details'
import { EventWhenWhere } from '@/components/event-when-where'
import { Hero } from '@/components/hero'
import { RegistrationForm } from '@/components/registration-form'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getEvent, hasEnded, isOpen } from '@/lib/events'

// This page used to be the home page. It now lives at /events/mixer and the
// home page lists every SEES'30 event.

export const revalidate = 30

export const metadata: Metadata = {
  title: { absolute: "SEES'30 MIXER" },
  description:
    "SEES'30 MIXER: unwind after shege. Picnic, outdoor games, good music, and meet & greet.",
}

export default async function MixerPage() {
  const event = await getEvent('mixer')
  const ended = event ? hasEnded(event) : false
  // If the event can't be loaded, keep the form; the register route still checks.
  const open = event ? isOpen(event) : true

  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <Hero />
        <EventWhenWhere eventSlug="mixer" />
        <EventDetails />
        <section className="px-6 pb-16">
          {open ? (
            <>
              <h2 className="mb-6 text-center font-display text-2xl text-primary text-glow-pink">
                Register Now
              </h2>
              <RegistrationForm eventSlug="mixer" />
            </>
          ) : (
            <div className="mx-auto max-w-md rounded-2xl border border-primary/40 bg-card p-6 text-center">
              <p className="font-display text-sm uppercase tracking-[0.3em] text-secondary">
                {ended ? 'Event ended' : 'Registration closed'}
              </p>
              <h2 className="mt-3 font-display text-3xl text-primary text-glow-pink">
                {ended ? 'That’s a wrap! 🎉' : 'Registration is closed'}
              </h2>
              <p className="mt-3 text-muted-foreground">
                {ended
                  ? 'The SEES’30 Mixer has ended and registration is closed. Thank you to everyone who pulled up. The next edition will be even better!'
                  : 'We’re no longer taking registrations for the Mixer.'}
              </p>
              <div className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
                <Link href="/memories" className="rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground">📸 Share & see photos</Link>
                <Link href="/games" className="rounded-lg border border-primary px-4 py-3 text-primary">🏆 Final team scores</Link>
                <Link href="/play/leaderboard" className="rounded-lg border border-border px-4 py-3">Bingo leaderboard</Link>
                <Link href="/status?event=mixer" className="rounded-lg border border-border px-4 py-3">Check my registration</Link>
              </div>
              <Link href="/#events" className="mt-4 inline-block text-sm text-muted-foreground underline">See other events</Link>
            </div>
          )}
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
