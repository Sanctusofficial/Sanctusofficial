'use client'

import { useEffect, useState } from 'react'

// Counts down to 1 January 2030 (Lagos time): the year this set graduates.
const TARGET = Date.parse('2030-01-01T00:00:00+01:00')

function left() {
  const ms = Math.max(0, TARGET - Date.now())
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor((ms / 3_600_000) % 24),
    minutes: Math.floor((ms / 60_000) % 60),
    seconds: Math.floor((ms / 1000) % 60),
  }
}

export function YearCountdown() {
  const [t, setT] = useState<ReturnType<typeof left> | null>(null)
  useEffect(() => {
    setT(left())
    const id = setInterval(() => setT(left()), 1000)
    return () => clearInterval(id)
  }, [])

  const units: [string, number | undefined][] = [
    ['days', t?.days],
    ['hrs', t?.hours],
    ['min', t?.minutes],
    ['sec', t?.seconds],
  ]
  return (
    <div className="flex items-end justify-center gap-3 sm:gap-5" aria-label="Countdown to 2030">
      {units.map(([label, value]) => (
        <div key={label} className="min-w-14 text-center sm:min-w-20">
          <div className="stat-number font-display text-4xl leading-none sm:text-6xl">
            {value === undefined ? '--' : label === 'days' ? value.toLocaleString() : String(value).padStart(2, '0')}
          </div>
          <div className="mt-2 text-[10px] uppercase tracking-[0.3em] text-muted-foreground sm:text-xs">{label}</div>
        </div>
      ))}
    </div>
  )
}
