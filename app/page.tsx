import { ArrowRight, Camera, CheckCircle2, AtSign, Crown, PartyPopper, Ticket, Trophy, Wallet } from 'lucide-react'
import Link from 'next/link'

import { ClassForms } from '@/components/class/class-forms'
import { PeopleGrid } from '@/components/class/people-grid'
import { YearCountdown } from '@/components/class/year-countdown'
import { EventCard } from '@/components/event-card'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getClassHome } from '@/lib/class-site'
import { formatEventDate, getEvents, isOpen } from '@/lib/events'
import { SITE } from '@/lib/site-content'

// Re-check the database at most once a minute, so new events, photos,
// shoutouts and birthdays show up without a redeploy.
export const revalidate = 60

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const STEPS = [
  { icon: Ticket, title: 'Reserve your spot', body: 'Pick an event and fill a short form with your name, email and matric number.' },
  { icon: Wallet, title: 'Pay with your code', body: 'Paid events give you a payment code. Add it to your transfer description before your hold runs out.' },
  { icon: CheckCircle2, title: "You're in", body: 'Once we match your payment, your ticket and QR code show up on the status page.' },
]

const primaryCta =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-[0_0_24px_oklch(0.73_0.24_355/50%)] transition hover:-translate-y-px hover:shadow-[0_0_40px_oklch(0.73_0.24_355/75%)]'
const secondaryCta =
  'inline-flex h-12 items-center justify-center gap-2 rounded-full border border-secondary/50 bg-background/40 px-7 text-sm font-semibold text-secondary backdrop-blur transition hover:bg-secondary/10'

function SectionTitle({ kicker, title, sub, color = 'pink' }: { kicker: string; title: string; sub?: string; color?: 'pink' | 'green' }) {
  return (
    <div className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">{kicker}</p>
      <h2 className={`mt-3 font-display text-4xl sm:text-5xl ${color === 'pink' ? 'text-primary text-glow-pink' : 'text-secondary text-glow-green'}`}>{title}</h2>
      {sub && <p className="mt-3 text-pretty text-muted-foreground">{sub}</p>}
    </div>
  )
}

export default async function HomePage() {
  const [{ upcoming, past, failed }, home] = await Promise.all([getEvents(), getClassHome()])
  const nextUp = upcoming.find((e) => isOpen(e))
  const nextUpWhen = nextUp ? formatEventDate(nextUp.starts_at) : null
  const fame = home.hallOfFame
  const hasFame = Boolean(fame.bingoChampion || fame.firstBingo || fame.firstBlackout || fame.topTeam)

  const stats = [
    { value: SITE.gcMembers, label: 'in the class GC' },
    { value: home.stats.attended, label: 'pulled up to the Mixer' },
    { value: home.stats.bingoMeets, label: 'new connections at bingo' },
    home.stats.photos > 0 ? { value: home.stats.photos, label: 'photos on the wall' } : { value: home.stats.members, label: 'signed up for events' },
  ]

  return (
    <>
      <SiteHeader />
      <main className="overflow-x-clip bg-background">
        {/* ---------- Hero ---------- */}
        <section className="relative isolate overflow-hidden">
          <div aria-hidden="true" className="vapor-glow absolute inset-0 -z-20" />
          <div aria-hidden="true" className="vapor-grid absolute -inset-x-1/2 bottom-0 -z-10 h-2/5" />
          <div aria-hidden="true" className="scanlines absolute inset-0 -z-10" />

          <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-20 pt-16 text-center sm:pb-28 sm:pt-24">
            <p className="rounded-full border border-secondary/40 bg-secondary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-secondary sm:text-xs">
              {SITE.kicker}
            </p>
            <h1 className="mt-6 font-display text-7xl leading-none text-primary text-glow-pink sm:text-9xl">
              <span className="glitch-text" data-text={SITE.name}>
                {SITE.name}
              </span>
            </h1>
            <p className="mt-6 text-2xl font-semibold text-foreground sm:text-3xl">{SITE.tagline}</p>
            <p className="mt-3 max-w-xl text-pretty text-muted-foreground">{SITE.intro}</p>

            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link href="#about" className={primaryCta}>
                Meet the set
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/memories" className={secondaryCta}>
                <Camera className="size-4" aria-hidden="true" />
                Share your photos
              </Link>
            </div>

            {nextUp && (
              <Link
                href={`/events/${nextUp.slug}`}
                className="group mt-10 inline-flex max-w-full items-center gap-3 rounded-full border border-border bg-card/80 py-1.5 pl-1.5 pr-4 text-left text-sm backdrop-blur transition-colors hover:border-primary/60"
              >
                <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">Next up</span>
                <span className="truncate">
                  <span className="font-semibold text-foreground">{nextUp.title}</span>
                  {nextUpWhen && <span className="text-muted-foreground"> &middot; {nextUpWhen.date}</span>}
                </span>
                <ArrowRight className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>

        {/* ---------- Stats + countdown ---------- */}
        <section className="reveal border-y border-border bg-card/40 px-6 py-14">
          <div className="mx-auto max-w-5xl">
            <dl className="grid grid-cols-2 gap-6 text-center lg:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="stat-number text-4xl sm:text-5xl">{s.value.toLocaleString()}</dd>
                  <dd className="mt-2 text-sm text-muted-foreground">{s.label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-12 border-t border-border pt-10 text-center">
              <p className="mb-6 text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Countdown to 2030 · the year we graduate</p>
              <YearCountdown />
            </div>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" className="reveal scroll-mt-16 px-6 py-20 sm:py-24">
          <div className="mx-auto grid max-w-5xl items-center gap-10 md:grid-cols-[1.1fr_1fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">About</p>
              <h2 className="mt-3 font-display text-4xl text-secondary text-glow-green sm:text-5xl">{SITE.about.heading}</h2>
              <div className="mt-6 space-y-4 text-pretty leading-relaxed text-muted-foreground">
                {SITE.about.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </div>
            <div className="neon-border overflow-hidden rounded-3xl">
              {home.photos[0] ? (
                <img src={home.photos[0].url} alt={home.photos[0].caption ?? 'SEES’30 Mixer'} className="aspect-[4/5] w-full object-cover" />
              ) : (
                <img src="/images/hero-banner.jpg" alt="SEES'30 Mixer poster" className="aspect-[4/5] w-full object-cover" />
              )}
            </div>
          </div>
        </section>

        {/* ---------- Class spotlights ---------- */}
        {home.spotlights.length > 0 && (
          <section id="spotlights" className="reveal scroll-mt-16 px-6 pb-20 sm:pb-24">
            <div className="mx-auto max-w-5xl">
              <SectionTitle kicker="Class spotlights" title="Pulling weight" sub="The people quietly (and loudly) carrying the set. Big up to every one of them." />
              <PeopleGrid people={home.spotlights} variant="spotlight" />
            </div>
          </section>
        )}

        {/* ---------- Exco ---------- */}
        {home.exco.length > 0 && (
          <section id="exco" className="reveal scroll-mt-16 border-y border-border bg-card/40 px-6 py-20 sm:py-24">
            <div className="mx-auto max-w-5xl">
              <SectionTitle kicker="Leadership" title="Meet the exco" sub="The team behind the set. Reach out to them anytime." color="green" />
              <PeopleGrid people={home.exco} variant="exco" />
            </div>
          </section>
        )}

        {/* ---------- Photo strip ---------- */}
        {home.photos.length > 0 && (
          <section className="reveal py-20 sm:py-24">
            <div className="px-6">
              <SectionTitle kicker="Memories" title="Through our lenses" sub="Shot by the set, for the set. Add yours." />
            </div>
            <div className="marquee overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
              <ul className="marquee-track gap-4 px-2">
                {[...home.photos, ...home.photos].map((p, i) => (
                  <li key={`${p.id}-${i}`} className="w-56 shrink-0 sm:w-72" aria-hidden={i >= home.photos.length}>
                    <figure className="overflow-hidden rounded-2xl border border-border bg-card">
                      <img src={p.url} alt={p.caption ?? 'SEES’30 memory'} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                      {(p.caption || p.by) && (
                        <figcaption className="truncate px-3 py-2 text-xs text-muted-foreground">
                          {p.caption}
                          {p.caption && p.by ? ' · ' : ''}
                          {p.by && `📸 ${p.by}`}
                        </figcaption>
                      )}
                    </figure>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 text-center">
              <Link href="/memories" className={secondaryCta}>
                See all photos & add yours
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}

        {/* ---------- Hall of fame ---------- */}
        {hasFame && (
          <section id="fame" className="reveal scroll-mt-16 px-6 pb-20 sm:pb-24">
            <div className="mx-auto max-w-5xl">
              <SectionTitle kicker="Hall of fame" title="Legends of the Mixer" />
              <ul className="flex flex-wrap justify-center gap-4 [&>li]:w-full sm:[&>li]:w-[calc(50%-0.5rem)] lg:[&>li]:w-[calc(25%-0.75rem)]">
                {fame.bingoChampion && (
                  <li className="neon-border rounded-3xl p-6 text-center">
                    <Crown className="mx-auto size-8 text-yellow-400" aria-hidden="true" />
                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">Bingo champion</p>
                    <p className="mt-2 font-display text-2xl text-foreground">{fame.bingoChampion.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{fame.bingoChampion.found}/8 found · {fame.bingoChampion.lines} lines</p>
                  </li>
                )}
                {fame.firstBingo && (
                  <li className="neon-border rounded-3xl p-6 text-center">
                    <PartyPopper className="mx-auto size-8 text-secondary" aria-hidden="true" />
                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">First BINGO</p>
                    <p className="mt-2 font-display text-2xl text-foreground">{fame.firstBingo.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      at {new Date(fame.firstBingo.at).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })}
                    </p>
                  </li>
                )}
                {fame.firstBlackout && (
                  <li className="neon-border rounded-3xl p-6 text-center">
                    <Trophy className="mx-auto size-8 text-primary" aria-hidden="true" />
                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">First full card</p>
                    <p className="mt-2 font-display text-2xl text-foreground">{fame.firstBlackout.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      at {new Date(fame.firstBlackout.at).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })}
                    </p>
                  </li>
                )}
                {fame.topTeam && (
                  <li className="neon-border rounded-3xl p-6 text-center">
                    <Trophy className="mx-auto size-8" style={{ color: fame.topTeam.color }} aria-hidden="true" />
                    <p className="mt-3 text-xs uppercase tracking-[0.25em] text-muted-foreground">Top team</p>
                    <p className="mt-2 font-display text-2xl" style={{ color: fame.topTeam.color }}>{fame.topTeam.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{fame.topTeam.total.toLocaleString()} points</p>
                  </li>
                )}
              </ul>
              <div className="mt-6 flex flex-wrap justify-center gap-4 text-sm">
                <Link href="/play/leaderboard" className="text-primary underline">Full bingo leaderboard</Link>
                <Link href="/games" className="text-primary underline">Team standings</Link>
              </div>
            </div>
          </section>
        )}

        {/* ---------- Events ---------- */}
        <section id="events" className="reveal scroll-mt-16 border-y border-border bg-card/40 px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <SectionTitle kicker="Events" title={upcoming.length > 0 ? 'Upcoming events' : 'Events'} sub={upcoming.length > 0 ? 'Pick one and pull up with your gang.' : undefined} />
            {upcoming.length > 0 ? (
              <ul className="grid gap-6 md:grid-cols-2">
                {upcoming.map((e) => (
                  <li key={e.slug}>
                    <EventCard event={e} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mx-auto max-w-md rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
                {failed ? "We couldn't load the events right now. Refresh in a moment." : 'The next one is in the works. Watch the GC for the announcement 👀'}
              </p>
            )}

            {past.length > 0 && (
              <div className="mt-14">
                <h3 className="mb-4 text-center font-display text-xl text-secondary text-glow-green">Past events</h3>
                <ul className="mx-auto flex max-w-2xl flex-col divide-y divide-border rounded-2xl border border-border bg-card">
                  {past.map((e) => {
                    const when = formatEventDate(e.starts_at)
                    return (
                      <li key={e.slug}>
                        <Link href={`/events/${e.slug}`} className="flex items-center justify-between gap-4 px-5 py-4 text-sm transition-colors hover:bg-muted/50">
                          <span className="font-medium text-foreground">{e.title}</span>
                          <span className="flex items-center gap-3 text-muted-foreground">
                            {when && <span>{when.date}</span>}
                            <ArrowRight className="size-4 text-primary" aria-hidden="true" />
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {nextUp && (
              <ol className="mt-14 grid gap-4 sm:grid-cols-3">
                {STEPS.map((s, i) => (
                  <li key={s.title} className="relative rounded-2xl border border-border bg-card p-6">
                    <span aria-hidden="true" className="absolute right-5 top-4 font-display text-4xl text-primary/25">{i + 1}</span>
                    <s.icon className="size-7 text-secondary" aria-hidden="true" />
                    <h3 className="mt-4 text-lg font-semibold text-foreground">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>

        {/* ---------- Birthdays & shoutouts ---------- */}
        <section id="shoutouts" className="reveal scroll-mt-16 px-6 py-20 sm:py-24">
          <div className="mx-auto max-w-5xl">
            <SectionTitle kicker="The set talks" title="Shoutouts & birthdays" sub="Hype someone up, or tell us when to celebrate you." />
            <div className="grid gap-6 lg:grid-cols-[1fr_1.05fr]">
              <div className="space-y-6">
                {(home.birthdaysToday.length > 0 || home.birthdaysThisMonth.length > 0) && (
                  <div className="neon-border rounded-3xl p-6">
                    {home.birthdaysToday.length > 0 && (
                      <div className="mb-4 rounded-2xl bg-primary/15 p-4 text-center">
                        <p className="text-3xl">🎂🎉</p>
                        <p className="mt-2 font-display text-xl text-primary">Happy birthday, {home.birthdaysToday.join(' & ')}!</p>
                      </div>
                    )}
                    {home.birthdaysThisMonth.length > 0 && (
                      <>
                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">Coming up in {MONTHS[home.month - 1]}</p>
                        <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
                          {home.birthdaysThisMonth.map((b) => (
                            <li key={`${b.name}-${b.day}`} className="flex items-center justify-between rounded-xl bg-muted/60 px-3 py-2">
                              <span className="truncate">{b.name}</span>
                              <span className="shrink-0 font-semibold text-primary">{b.day}</span>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </div>
                )}
                {home.shoutouts.length > 0 ? (
                  <ul className="space-y-3">
                    {home.shoutouts.map((s) => (
                      <li key={s.id} className="rounded-2xl border border-border bg-card p-4">
                        <p className="text-sm">
                          <span className="font-semibold text-secondary">To {s.to_name}:</span> {s.message}
                        </p>
                        <p className="mt-2 text-xs text-muted-foreground">from {s.from_name}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="rounded-2xl border border-dashed border-border p-8 text-center text-muted-foreground">
                    No shoutouts yet. Be the first to hype someone up! 📣
                  </p>
                )}
              </div>
              <ClassForms />
            </div>
          </div>
        </section>

        {SITE.socials.length > 0 && (
          <section className="reveal px-6 pb-20 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-muted-foreground">Follow the set</p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              {SITE.socials.map((s) => (
                <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className={secondaryCta}>
                  <AtSign className="size-4" aria-hidden="true" />
                  {s.label}
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  )
}
