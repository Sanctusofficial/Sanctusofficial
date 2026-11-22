import type { Person } from '@/lib/class-site'

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
}

// Exco members (compact cards) or class spotlights (bigger story cards).
export function PeopleGrid({ people, variant }: { people: Person[]; variant: 'exco' | 'spotlight' }) {
  if (variant === 'spotlight') {
    return (
      <ul className="grid gap-5 md:grid-cols-2">
        {people.map((p) => (
          <li key={p.id} className="neon-border flex flex-col overflow-hidden rounded-3xl sm:flex-row">
            <div className="relative aspect-[4/3] w-full shrink-0 bg-muted sm:aspect-auto sm:w-48">
              {p.photoUrl ? (
                <img src={p.photoUrl} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center font-display text-5xl text-primary/60">{initials(p.name)}</span>
              )}
            </div>
            <div className="flex flex-col justify-center gap-2 p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">{p.role}</p>
              <h3 className="font-display text-2xl text-foreground">{p.name}</h3>
              {p.blurb && <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{p.blurb}</p>}
              {p.instagram && (
                <a href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                  @{p.instagram}
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {people.map((p) => (
        <li key={p.id} className="group neon-border overflow-hidden rounded-2xl text-center">
          <div className="relative aspect-square bg-muted">
            {p.photoUrl ? (
              <img src={p.photoUrl} alt={p.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />
            ) : (
              <span className="absolute inset-0 flex items-center justify-center font-display text-4xl text-primary/60">{initials(p.name)}</span>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-foreground">{p.name}</h3>
            <p className="mt-0.5 text-xs font-medium uppercase tracking-wider text-secondary">{p.role}</p>
            {p.blurb && <p className="mt-2 line-clamp-3 text-xs text-muted-foreground">{p.blurb}</p>}
            {p.instagram && (
              <a href={`https://instagram.com/${p.instagram}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-primary hover:underline">
                @{p.instagram}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
