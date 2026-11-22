import Link from 'next/link'

// Shown in place of a game once it has been closed from /admin/games.
export function GameClosed({
  title,
  message,
  links,
}: {
  title: string
  message: string
  links: { href: string; label: string; primary?: boolean }[]
}) {
  return (
    <div className="rounded-2xl border border-primary/40 bg-card p-6 text-center">
      <p className="font-display text-sm uppercase tracking-[0.3em] text-secondary">Closed</p>
      <h2 className="mt-3 font-display text-3xl text-primary text-glow-pink">{title}</h2>
      <p className="mt-3 text-muted-foreground">{message}</p>
      <div className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={l.primary ? 'rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground' : 'rounded-lg border border-primary px-4 py-3 text-primary'}
          >
            {l.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
